import { useEffect, useState } from 'react';
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router';
import type { Lang, Role, Screen } from '../../types/cleardesk';
import { AgencyWorkspace } from '../agency/AgencyWorkspace';
import { TopHeader } from '../layout/TopHeader';
import { ImporterWorkspace } from '../importer/ImporterWorkspace';
import { ShipmentProgress } from '../importer/ShipmentProgress';
import { readShipments, shipmentStorageKey, type ImporterShipment } from '../importer/shipments';
import { HomeWorkspaceScreen, LanguageScreen, LoginScreen } from './EntryScreens';
import { FirstVisitGuide, WalkthroughGuide } from './WalkthroughGuide';

const preferenceKey = 'cleardesk.entry.language';
const sessionKey = 'cleardesk.entry.role';
const guideSeenKey = 'cleardesk.entry.guide-seen';

function readLanguage(): Lang | '' {
  const value = localStorage.getItem(preferenceKey);
  return value === 'en' || value === 'bn' ? value : '';
}

function readRole(): Role {
  const value = sessionStorage.getItem(sessionKey);
  return value === 'importer' || value === 'cnf' ? value : '';
}

export function EntryApp() {
  const [lang, setLang] = useState(readLanguage);
  const [role, setRole] = useState(readRole);
  const [shipments, setShipments] = useState(readShipments);
  const [showFirstVisitGuide, setShowFirstVisitGuide] = useState(() => localStorage.getItem(guideSeenKey) !== '1');
  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname;
  const workspace = role === 'cnf' ? '/agency' : '/importer';
  const returnTo = location.state?.returnTo;
  const screen: Screen = path === '/' ? 'language' :
    path.startsWith('/agency') ? 'cnf' : path.startsWith('/importer') ? 'importer' :
    path.startsWith('/sign-in/') ? 'login' : 'home';
  const visualScreen = path === '/workspaces' ? 'workspace'
    : screen === 'login' ? 'signin'
    : screen === 'cnf' ? path === '/agency' ? 'agency' : /\/(declaration|report)$/.test(path) ? 'report' : 'dossier'
    : screen;

  useEffect(() => {
    document.documentElement.lang = path === '/' ? 'bn' : lang || 'bn';
  }, [lang, path]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);

  useEffect(() => {
    localStorage.setItem(shipmentStorageKey, JSON.stringify(shipments));
  }, [shipments]);

  function saveShipment(next: ImporterShipment) {
    setShipments((previous) => previous.some((item) => item.id === next.id)
      ? previous.map((item) => item.id === next.id ? next : item)
      : [next, ...previous]);
  }

  function selectLanguage(next: Lang) {
    localStorage.setItem(preferenceKey, next);
    setLang(next);
    navigate(returnTo ?? (role ? workspace : '/workspaces'), { replace: true });
  }

  function signIn(next: Exclude<Role, ''>) {
    sessionStorage.setItem(sessionKey, next);
    setRole(next);
    navigate(next === 'cnf' ? '/agency' : '/importer', { replace: true });
  }

  function endSession(destination: string) {
    sessionStorage.removeItem(sessionKey);
    setRole('');
    navigate(destination, { replace: true });
  }

  const shipmentRoute = path.match(/^(\/importer\/shipments\/[^/]+)\/(details|documents|submitted|requests)$/);
  const agencyRoute = path.match(/^(\/agency\/dossiers\/[^/]+)(\/(?:collect|verification|compliance|declaration|report))?(\/[^/]+)?$/);
  const goBack = path === '/guide' ? () => navigate(location.state?.guideFrom ?? (role ? workspace : '/workspaces'))
    : role === 'importer' && path === '/importer/notifications' ? () => navigate('/importer')
    : role === 'importer' && shipmentRoute
    ? () => navigate(shipmentRoute[2] === 'documents' ? `${shipmentRoute[1]}/details`
      : shipmentRoute[2] === 'requests' ? `${shipmentRoute[1]}/submitted` : '/importer')
    : role === 'cnf' && agencyRoute
      ? () => navigate(agencyRoute[3] ? `${agencyRoute[1]}${agencyRoute[2]}` : agencyRoute[2] ? agencyRoute[1] : '/agency')
    : role === 'cnf' && path === '/agency' ? () => endSession('/sign-in/cnf')
    : screen === 'login' ? () => navigate('/workspaces', { replace: true })
    : screen === 'home' && path === '/workspaces'
      ? () => navigate('/', { replace: true, state: { returnTo: '/workspaces' } })
      : undefined;

  function renderWorkspace(target: Exclude<Role, ''>) {
    if (!lang) return <Navigate to="/" replace />;
    if (!role) return <Navigate to={`/sign-in/${target}`} replace />;
    if (role !== target) return <Navigate to={workspace} replace />;
    if (target === 'importer') return <ImporterWorkspace lang={lang} shipments={shipments} save={saveShipment} />;
    return <AgencyWorkspace lang={lang} shipments={shipments} save={saveShipment} />;
  }

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
      <TopHeader
        lang={lang}
        role={role}
        screen={screen}
        onNavigate={(destination) => {
          if (destination === 'language') navigate('/', { state: { returnTo: path + location.search } });
          else navigate(role ? workspace : '/workspaces');
        }}
        onLogout={() => endSession('/workspaces')}
        onBack={goBack}
        onGuide={lang && path !== '/' && path !== '/guide' ? () => navigate('/guide', { state: { guideFrom: path } }) : undefined}
      />
      <main data-screen={visualScreen}>
        {role === 'importer' && lang && shipmentRoute && <ShipmentProgress lang={lang} step={shipmentRoute[2]} />}
        <Routes>
          <Route path="/" element={<LanguageScreen onSelectLang={selectLanguage} />} />
          <Route path="/guide" element={lang ? <WalkthroughGuide lang={lang} /> : <Navigate to="/" replace />} />
          <Route path="/workspaces" element={
            !lang ? <Navigate to="/" replace /> :
            role ? <Navigate to={workspace} replace /> :
            <HomeWorkspaceScreen lang={lang} onSelectWorkspace={(target) => navigate(`/sign-in/${target}`)} />
          } />
          {(['importer', 'cnf'] as const).map((target) => (
            <Route key={target} path={`/sign-in/${target}`} element={
              !lang ? <Navigate to="/" replace /> :
              role ? <Navigate to={workspace} replace /> :
              <LoginScreen key={target} lang={lang} target={target} onSuccess={signIn} />
            } />
          ))}
          <Route path="/importer/*" element={renderWorkspace('importer')} />
          <Route path="/agency/*" element={renderWorkspace('cnf')} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {showFirstVisitGuide && <FirstVisitGuide initialLang={lang || 'bn'} onContinue={() => {
        localStorage.setItem(guideSeenKey, '1');
        setShowFirstVisitGuide(false);
      }} />}
      </LazyMotion>
    </MotionConfig>
  );
}

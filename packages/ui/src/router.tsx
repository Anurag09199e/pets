import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';

interface LocationState {
  pathname: string;
  search: string;
  hash: string;
}

interface RouterContextValue {
  location: LocationState;
  navigate: (to: string, options?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);
const ParamsContext = createContext<Record<string, string | undefined>>({});

function readWindowLocation(): LocationState {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '', hash: '' };
  }
  return {
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
    hash: window.location.hash || '',
  };
}

function matchPath(
  pattern: string,
  pathname: string,
): Record<string, string> | null {
  if (pattern === '*') return {};
  const normalize = (p: string) => {
    const trimmed = p.replace(/\/+$/, '');
    return trimmed === '' ? '/' : trimmed;
  };
  const pat = normalize(pattern);
  const path = normalize(pathname);

  if (pat === path) return {};

  const patParts = pat.split('/').filter(Boolean);
  const pathParts = path.split('/').filter(Boolean);
  if (patParts.length !== pathParts.length) return null;

  const params: Record<string, string> = {};
  for (let i = 0; i < patParts.length; i++) {
    const segment = patParts[i];
    const value = pathParts[i];
    if (segment.startsWith(':')) {
      params[segment.slice(1)] = decodeURIComponent(value);
    } else if (segment !== value) {
      return null;
    }
  }
  return params;
}

export function BrowserRouter({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<LocationState>(readWindowLocation);

  useEffect(() => {
    const onPopState = () => setLocation(readWindowLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (to: string, options?: { replace?: boolean }) => {
      if (typeof window === 'undefined') return;
      const targetUrl = new URL(to, window.location.origin);
      const nextHref = `${targetUrl.pathname}${targetUrl.search}${targetUrl.hash}`;
      if (options?.replace) {
        window.history.replaceState({}, '', nextHref);
      } else {
        window.history.pushState({}, '', nextHref);
      }
      setLocation({
        pathname: targetUrl.pathname || '/',
        search: targetUrl.search || '',
        hash: targetUrl.hash || '',
      });
      if (!targetUrl.hash) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [],
  );

  const value = useMemo(() => ({ location, navigate }), [location, navigate]);

  return (
    <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
  );
}

export interface RouteProps {
  path: string;
  element: ReactNode;
}

export function Route(_props: RouteProps) {
  return null;
}

export function Routes({ children }: { children: ReactNode }) {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('Routes must be used inside BrowserRouter');
  }

  let matchedElement: ReactNode = null;
  let matchedParams: Record<string, string> = {};
  let fallbackElement: ReactNode = null;

  Children.forEach(children, (child) => {
    if (matchedElement !== null || !isValidElement<RouteProps>(child)) return;
    const { path, element } = child.props;
    if (path === '*') {
      fallbackElement = element;
      return;
    }
    const params = matchPath(path, ctx.location.pathname);
    if (params !== null) {
      matchedElement = element;
      matchedParams = params;
    }
  });

  if (matchedElement === null) {
    return <ParamsContext.Provider value={{}}>{fallbackElement}</ParamsContext.Provider>;
  }

  return (
    <ParamsContext.Provider value={matchedParams}>
      {matchedElement as ReactElement}
    </ParamsContext.Provider>
  );
}

export interface LinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
  replace?: boolean;
}

export function Link({ to, replace, onClick, ...props }: LinkProps) {
  const ctx = useContext(RouterContext);

  return (
    <a
      href={to}
      onClick={(event) => {
        onClick?.(event);
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          !ctx ||
          to.startsWith('http://') ||
          to.startsWith('https://')
        ) {
          return;
        }
        event.preventDefault();
        ctx.navigate(to, { replace });
      }}
      {...props}
    />
  );
}

export function useNavigate() {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useNavigate must be used inside BrowserRouter');
  }
  return ctx.navigate;
}

export function useLocation(): LocationState {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useLocation must be used inside BrowserRouter');
  }
  return ctx.location;
}

export function useParams(): Record<string, string | undefined> {
  return useContext(ParamsContext);
}

export function useSearchParams(): [
  URLSearchParams,
  (next: URLSearchParams | Record<string, string>) => void,
] {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useSearchParams must be used inside BrowserRouter');
  }

  const params = useMemo(
    () => new URLSearchParams(ctx.location.search),
    [ctx.location.search],
  );

  const setParams = useCallback(
    (next: URLSearchParams | Record<string, string>) => {
      const sp = next instanceof URLSearchParams ? next : new URLSearchParams(next);
      const qs = sp.toString();
      ctx.navigate(`${ctx.location.pathname}${qs ? `?${qs}` : ''}`);
    },
    [ctx],
  );

  return [params, setParams];
}

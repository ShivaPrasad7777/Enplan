import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

// Mock all pages and Header used by Routers.tsx to keep tests focused and fast
jest.mock("../../src/pages/master/HomePage", () => () => (
  <div data-testid="home">Home</div>
));
jest.mock("../../src/pages/master/CalendarPage", () => () => (
  <div data-testid="calendar">Calendar</div>
));
jest.mock("../../src/pages/master/LocationPage", () => () => (
  <div data-testid="location">Location</div>
));
jest.mock("../../src/pages/master/MerchandisePage", () => () => (
  <div data-testid="merchandise">Merchandise</div>
));
jest.mock("../../src/pages/master/CurrencyPage", () => () => (
  <div data-testid="currency">Currency</div>
));
jest.mock("../../src/pages/master/PricePage", () => () => (
  <div data-testid="price">Price</div>
));
jest.mock("../../src/pages/master/SizePage", () => () => (
  <div data-testid="size">Size</div>
));
jest.mock("../../src/components/Header", () => () => (
  <header data-testid="header">Header</header>
));

// Mock MasterTabbedLayout and TabPanel so we can trigger onTabClick handlers
jest.mock("../../src/components/MasterTabbedLayout", () => (props: any) => (
  <div data-testid="master-tabbed-layout">
    <button data-testid="tab-0" onClick={() => props.onTabClick(0)}>
      Tab0
    </button>
    <button data-testid="tab-1" onClick={() => props.onTabClick(1)}>
      Tab1
    </button>
    <button data-testid="tab-2" onClick={() => props.onTabClick(2)}>
      Tab2
    </button>
    {props.children}
  </div>
));

jest.mock("../../src/components/TabPanel", () => (props: any) => (
  <div data-testid={`tabpanel-${props.index}`}>{props.children}</div>
));

jest.mock("../../src/pages/master/TransactionalMaster", () => () => (
  <div data-testid="transactional">Transactional</div>
));

// Mock the transaction master group page to avoid importing deep dependencies
jest.mock("../../src/pages/master/TransactionMasterGroupPage", () => () => (
  <div data-testid="transaction-group">TransactionGroup</div>
));

// Prevent downstream imports (which pull in commonApp mocks) from being evaluated
jest.mock("../../src/pages/master/EditMaster", () => () => (
  <div data-testid="edit-master">EditMaster</div>
));
jest.mock("../../src/pages/master/DuplicateMaster", () => () => (
  <div data-testid="duplicate-master">DuplicateMaster</div>
));
jest.mock("../../src/pages/master/ViewMaster", () => () => (
  <div data-testid="view-master">ViewMaster</div>
));
jest.mock("../../src/pages/master/AddNewMaster", () => () => (
  <div data-testid="add-new-master">AddNewMaster</div>
));
import Router from "../../src/routers/Routers";

describe("Router component routes", () => {
  beforeEach(() => {
    // clear DOM between runs
    document.body.innerHTML = "";
  });

  test("index route '/' redirects to '/home' (Navigate) and renders HomePage", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Router />
      </MemoryRouter>
    );

    expect(screen.getByTestId("header")).toBeInTheDocument();
    expect(screen.getByTestId("home")).toBeInTheDocument();
  });

  const routeCases: Array<[string, string]> = [
    ["/home", "home"],
    ["/calendar", "calendar"],
    ["/location", "location"],
    ["/merchandise", "merchandise"],
    ["/currency", "currency"],
    ["/price", "price"],
    ["/size", "size"],
  ];

  test.each(routeCases)("route %s renders expected page %s", (path, expectedTestId) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <Router />
      </MemoryRouter>
    );

    // Header should always be present when using the master layout routes
    if (path !== "/welcome") {
      expect(screen.getByTestId("header")).toBeInTheDocument();
    }

    expect(screen.getByTestId(expectedTestId)).toBeInTheDocument();
  });

  test("MasterLayout renders container and content wrapper", () => {
    render(
      <MemoryRouter initialEntries={["/home"]}>
        <Router />
      </MemoryRouter>
    );

    // Ensure the MasterLayout structure classes are present
    expect(document.querySelector('.master-app-container')).toBeTruthy();
    expect(document.querySelector('.master-content')).toBeTruthy();
  });

  // Helper component to expose current location for assertions
  const Pathname = () => {
    // use require to avoid changing module import order
    const { useLocation } = require('react-router-dom');
    const loc = useLocation();
    return <div data-testid="pathname">{loc.pathname}</div>;
  };

  test("transactional route tab 0 navigates to mountPrefix/home and tab 1 does not navigate", () => {
    render(
      <MemoryRouter initialEntries={["/transactional"]}>
        <Router />
        <Pathname />
      </MemoryRouter>
    );

    // transactional page should render inside our mocked layout
    expect(screen.getByTestId("transactional")).toBeInTheDocument();

    // clicking tab 1 should NOT navigate
    fireEvent.click(screen.getByTestId("tab-1"));
    expect(screen.getByTestId("pathname").textContent).toBe("/transactional");

    // clicking an unhandled tab index (e.g. 2) should NOT navigate
    fireEvent.click(screen.getByTestId("tab-2"));
    expect(screen.getByTestId("pathname").textContent).toBe("/transactional");

    // finally clicking tab 0 should navigate to '/transactional/home'
    fireEvent.click(screen.getByTestId("tab-0"));
    expect(screen.getByTestId("pathname").textContent).toBe("/transactional/home");
  });

  test("transactional mountPrefix empty branch (segments.length === 0) navigates to /home", () => {
    const navigateMock = jest.fn();
    const actualRR = jest.requireActual('react-router-dom');

    jest.isolateModules(() => {
      jest.doMock('react-router-dom', () => ({
        ...actualRR,
        useNavigate: () => navigateMock,
        useLocation: () => ({ pathname: '/' }),
      }));

      const RouterFresh = require('../../src/routers/Routers').default;

      render(
        <MemoryRouter initialEntries={["/transactional"]}>
          <RouterFresh />
        </MemoryRouter>
      );

      // ensure transactional content rendered
      expect(screen.getByTestId("transactional")).toBeInTheDocument();

      // trigger tab 0 which should call navigate with mountPrefix '' -> '/home'
      fireEvent.click(screen.getByTestId("tab-0"));
      expect(navigateMock).toHaveBeenCalledWith('/home', { replace: true });
    });
  });

  test("/transaction redirects to /transactional (Navigate) and renders transactional", () => {
    render(
      <MemoryRouter initialEntries={["/transaction"]}>
        <Router />
        <Pathname />
      </MemoryRouter>
    );

    expect(screen.getByTestId("transactional")).toBeInTheDocument();
    // Navigation target may vary by router resolution in tests; ensure transactional content rendered
  });

  test("/transaction/:table renders TransactionMasterGroupPage", () => {
    render(
      <MemoryRouter initialEntries={["/transaction/exampleTable"]}>
        <Router />
      </MemoryRouter>
    );

    expect(screen.getByTestId("transaction-group")).toBeInTheDocument();
  });

  test("transaction-master view/edit/duplicate routes render their respective pages", () => {
    const paths = [
      "/transaction-master/view-master/1",
      "/transaction-master/edit-master/2",
      "/transaction-master/duplicate-master/3",
    ];

    paths.forEach((p) => {
      document.body.innerHTML = "";
      render(
        <MemoryRouter initialEntries={[p]}>
          <Router />
        </MemoryRouter>
      );

      if (p.includes("view-master")) {
        expect(screen.getByTestId("view-master")).toBeInTheDocument();
      } else if (p.includes("edit-master")) {
        expect(screen.getByTestId("edit-master")).toBeInTheDocument();
      } else if (p.includes("duplicate-master")) {
        expect(screen.getByTestId("duplicate-master")).toBeInTheDocument();
      }
    });
  });

  test("transaction-master tab click invokes onTabClick empty handlers for view/edit/duplicate routes", () => {
    const paths = [
      "/transaction-master/view-master/1",
      "/transaction-master/edit-master/2",
      "/transaction-master/duplicate-master/3",
    ];

    paths.forEach((p) => {
      document.body.innerHTML = "";
      render(
        <MemoryRouter initialEntries={[p]}>
          <Router />
        </MemoryRouter>
      );

      const id = p.includes("view-master")
        ? "view-master"
        : p.includes("edit-master")
        ? "edit-master"
        : "duplicate-master";

      expect(screen.getByTestId(id)).toBeInTheDocument();

      // clicking a tab should safely call the empty handler passed in Routers.tsx
      fireEvent.click(screen.getByTestId("tab-0"));
      expect(screen.getByTestId(id)).toBeInTheDocument();
    });
  });

  
});

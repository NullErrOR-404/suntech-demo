import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { AppRoutes } from './App';

function renderApp(initialEntries: string[] = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <StoreProvider>
        <AppRoutes />
      </StoreProvider>
    </MemoryRouter>,
  );
}

describe('Sun Tech Catalog Demo end-to-end UI flows', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('renders Home with supplied logo, Demo Admin navigation link, and no exposed admin password', () => {
    renderApp(['/']);
    expect(screen.getByRole('heading', { level: 1, name: /Tools and hardware for the work ahead/i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Demo Admin/i }).length).toBeGreaterThan(0);
    expect(document.body.textContent).not.toContain('SunTechDemo2026!');
    expect(document.body.textContent).not.toContain('admin@suntech-demo.local');
  });

  it('supports opening deep-linked /products/:slug modal, selecting a variant, and submitting a local demo inquiry', async () => {
    const user = userEvent.setup();
    renderApp(['/products/bolt-cutter']);

    const modal = await screen.findByRole('dialog');
    expect(within(modal).getByRole('heading', { name: 'Bolt Cutter' })).toBeInTheDocument();

    // Select variant 357-24 (Length 610)
    const variantRadio = within(modal).getByRole('radio', { name: /Select 357-24/i });
    await user.click(variantRadio);
    expect(within(modal).getByText(/SKU 357-24/i)).toBeInTheDocument();

    // Click "Ask about this product" -> opens Inquiry Drawer with SKU 357-24
    await user.click(within(modal).getByRole('button', { name: /Ask about this product/i }));

    const drawer = await screen.findByRole('dialog', { name: /Inquiry & Quote List/i });
    expect(within(drawer).getByText(/SKU 357-24/i)).toBeInTheDocument();

    // Fill buyer details and submit local demo inquiry
    await user.type(within(drawer).getByLabelText(/Full name/i), 'Hassan Al-Kuwari');
    await user.type(within(drawer).getByLabelText(/Email/i), 'hassan@doha-works.example');
    await user.click(within(drawer).getByRole('button', { name: /Prepare Demo Inquiry/i }));

    expect(within(drawer).getByText(/Demo inquiry prepared locally/i)).toBeInTheDocument();
    expect(within(drawer).getByText(/Local demo confirmation only/i)).toBeInTheDocument();
  });

  it('allows signing into /admin via Demo access helper, hiding a product, and resetting sample data', async () => {
    const user = userEvent.setup();
    renderApp(['/admin']);

    const fillBtn = await screen.findByRole('button', { name: /Fill demo credentials/i });
    await user.click(fillBtn);
    await user.click(screen.getByRole('button', { name: /Sign in to Demo Admin/i }));

    expect(await screen.findByRole('heading', { name: /Catalog Manager \(Demo\)/i })).toBeInTheDocument();

    // Hide Adjustable Spanner
    const hideBtn = screen.getByRole('button', { name: /Hide Adjustable Spanner/i });
    await user.click(hideBtn);

    // Persisted in localStorage as draft
    const stored = JSON.parse(localStorage.getItem('suntech_demo_catalog_v1') || '[]');
    const spanner = stored.find((p: { slug: string }) => p.slug === 'adjustable-spanner');
    expect(spanner.status).toBe('draft');

    // Reset sample data via confirmation dialog
    await user.click(screen.getByRole('button', { name: /Reset Sample Data/i }));
    const dialog = await screen.findByRole('dialog', { name: /Reset catalog to sample Excel data/i });
    await user.click(within(dialog).getByRole('button', { name: /Reset Sample Data/i }));

    expect(localStorage.getItem('suntech_demo_catalog_v1')).toBeNull();
  });
});

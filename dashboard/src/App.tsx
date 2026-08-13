import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/toaster';
import NotFound from '@/pages/not-found';
import { useFilters } from './hooks/useFilters';
import { useBitrixData } from './hooks/useBitrixData';
import { Filters } from './components/Filters';
import { DashboardTable } from './components/DashboardTable';
import { FileDown, Loader2, RefreshCw, AlertCircle } from 'lucide-react';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    }
  }
});

function Dashboard() {
  const filters = useFilters();
  const { 
    stages, 
    users, 
    dealsP, 
    dealsF, 
    dealsS, 
    dealOwnerIds,
    isLoading, 
    isFetching, 
    error, 
    refetchAll 
  } = useBitrixData(
    filters.userIds,
    filters.dateFrom, 
    filters.dateTo
  );

  const selectedUsers = users?.filter(user => filters.userIds.includes(user.ID)) ?? [];
  const fullName = selectedUsers.length === 0
    ? 'Все'
    : selectedUsers.map(user => `${user.NAME} ${user.LAST_NAME}`.trim()).join(', ');

  // Показываем в фильтре только сотрудников со сделками
  // в выбранном периоде, включая неактивных владельцев сделок.
  const usersWithDeals = users?.filter(u => dealOwnerIds.includes(u.ID)) ?? [];
  const handleExportPdf = () => {
    const previousTitle = document.title;
    document.title = `Дашборд Bitrix24 — ${filters.dateFrom} — ${filters.dateTo}`;
    window.print();
    window.setTimeout(() => {
      document.title = previousTitle;
    }, 1000);
  };

  return (
    <div className="dashboard-shell" style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h1 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0 0 4px 0' }}>КАМ: {fullName}</h1>
          <div className="print-meta">
            Период: {filters.dateFrom} — {filters.dateTo}
          </div>
        </div>

        <div className="no-print" style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={handleExportPdf}
            disabled={isLoading || !!error}
            title="Открыть печать для сохранения отчёта в PDF"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              backgroundColor: '#4472C4',
              color: '#fff',
              border: '1px solid #365F91',
              borderRadius: '4px',
              cursor: isLoading || error ? 'not-allowed' : 'pointer',
              opacity: isLoading || error ? 0.7 : 1,
              fontWeight: 500,
              fontSize: '14px',
            }}
          >
            <FileDown size={16} />
            Выгрузить PDF
          </button>
          <button
            onClick={refetchAll}
            disabled={isFetching}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              backgroundColor: '#fff',
              border: '1px solid #D0D0D0',
              borderRadius: '4px',
              cursor: isFetching ? 'not-allowed' : 'pointer',
              opacity: isFetching ? 0.7 : 1,
              fontWeight: 500,
              fontSize: '14px'
            }}
          >
            <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
            Обновить данные
          </button>
        </div>
      </div>

      <div className="no-print">
        <Filters
          users={usersWithDeals}
          userIds={filters.userIds}
          setUserIds={filters.setUserIds}
          rangeType={filters.rangeType}
          setRangeType={filters.setRangeType}
          dateFrom={filters.dateFrom}
          setDateFrom={filters.setDateFrom}
          dateTo={filters.dateTo}
          setDateTo={filters.setDateTo}
        />
      </div>

      {error ? (
        <div style={{ backgroundColor: '#FEE2E2', color: '#991B1B', padding: '16px', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
          <AlertCircle size={20} />
          Ошибка загрузки данных из Битрикс24. Проверьте подключение к сети.
        </div>
      ) : null}

      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
          <Loader2 size={36} className="animate-spin text-blue-600" />
        </div>
      ) : stages ? (
        <div>
          <DashboardTable type="P" title="Оперативка" stages={stages} deals={dealsP} />
          <DashboardTable type="F" title="Забраковка" stages={stages} deals={dealsF} />
          <DashboardTable type="S" title="Завершённые" stages={stages} deals={dealsS} />
        </div>
      ) : null}
      
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

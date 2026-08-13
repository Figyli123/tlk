import React from 'react';
import { BitrixDeal, BitrixStage } from '../types';

interface TableProps {
  type: 'P' | 'F' | 'S';
  title: string;
  stages: BitrixStage[];
  deals: BitrixDeal[] | undefined;
}

const COLORS = {
  P: '#4472C4',
  F: '#C00000',
  S: '#375623',
};

const COLS = {
  P: ['Стадия', 'Фактическое кол-во Сделок', 'Фактическое кол-во ГЕ', 'Плановая прибыль', 'Плановая средняя рентабельность'],
  F: ['Стадия', 'Фактическое кол-во Сделок', 'Фактическое кол-во ГЕ', 'Упущенная прибыль (УП)', 'Средняя рентабельность от УП'],
  S: ['Стадия', 'Фактическое кол-во Сделок', 'Фактическое кол-во ГЕ', 'Фактическая прибыль', 'Фактическая средняя рентабельность'],
};

const formatCurrency = (val: number) => {
  if (val === 0) return '— ₽';
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', minimumFractionDigits: 2 }).format(val);
};

const formatPercent = (val: number) => {
  if (val === 0) return '0,00%';
  return val.toFixed(2).replace('.', ',') + '%';
};

const parseNumber = (value: string | null | undefined) => {
  if (!value) return 0;
  const normalized = value
    .split('|')[0]
    .replace(/\s/g, '')
    .replace(',', '.');
  return Number.parseFloat(normalized) || 0;
};

export function DashboardTable({ type, title, stages, deals = [] }: TableProps) {
  // Build a map: STAGE_ID → stage info
  const stageById = new Map<string, BitrixStage>();
  for (const s of stages) {
    stageById.set(s.ID, s);
  }

  const uniqueStageNames = new Map<string, { sort: number; name: string }>();
  for (const s of stages) {
    if (s.SEMANTICS === type && !uniqueStageNames.has(s.NAME)) {
      // Keep the main-funnel order first, then append stages that exist only
      // in the other funnels so the totals cover the full analytics export.
      const sort = s.isReference ? s.SORT : 1000 + s.SORT;
      uniqueStageNames.set(s.NAME, { sort, name: s.NAME });
    }
  }

  // Sort unique stages by SORT
  const orderedStages = Array.from(uniqueStageNames.values()).sort((a, b) => a.sort - b.sort);
  const completedStage = type === 'S'
    ? orderedStages.find(({ name }) => name.trim().toLocaleLowerCase('ru-RU') === 'тэу успешна')
      ?? orderedStages[0]
    : undefined;

  // Build rows: for each unique stage name, collect ALL deals whose STAGE_ID maps to that name
  const rows = orderedStages.map(({ name }) => {
    const stageDeals = type === 'S'
      ? name === completedStage?.name ? deals : []
      : deals.filter(d => {
          const stageInfo = stageById.get(d.STAGE_ID);
          return stageInfo?.NAME === name;
        });

    const count = stageDeals.length;
    const ge = stageDeals.reduce((sum, d) => sum + parseNumber(d.UF_CRM_1749199901907), 0);

    let profit = 0;
    let rentabilitySum = 0;
    let rentabilityCount = 0;

    if (type === 'P' || type === 'F') {
      profit = stageDeals.reduce((sum, d) => sum + parseNumber(d.UF_CRM_1749447869408), 0);
      stageDeals.forEach(d => {
        const r = parseNumber(d.UF_CRM_1749447882554);
        if (!isNaN(r) && r !== 0) { rentabilitySum += r; rentabilityCount++; }
      });
    } else {
      profit = stageDeals.reduce((sum, d) => sum + parseNumber(d.UF_CRM_1759323860), 0);
      stageDeals.forEach(d => {
        const r = parseNumber(d.UF_CRM_1750159905735);
        if (!isNaN(r) && r !== 0) { rentabilitySum += r; rentabilityCount++; }
      });
    }

    const rentability = rentabilityCount > 0 ? rentabilitySum / rentabilityCount : 0;
    return { stageName: name, count, ge, profit, rentability };
  });

  // Totals
  const totalCount = rows.reduce((sum, r) => sum + r.count, 0);
  const totalGe = rows.reduce((sum, r) => sum + r.ge, 0);
  const totalProfit = rows.reduce((sum, r) => sum + r.profit, 0);

  let totalRentSum = 0;
  let totalRentCount = 0;
  deals.forEach(d => {
    const raw = type === 'S' ? d.UF_CRM_1750159905735 : d.UF_CRM_1749447882554;
    const r = parseNumber(raw);
    if (!isNaN(r) && r !== 0) { totalRentSum += r; totalRentCount++; }
  });
  const totalRentability = totalRentCount > 0 ? totalRentSum / totalRentCount : 0;

  const headerBg = COLORS[type];
  const thStyle: React.CSSProperties = {
    backgroundColor: headerBg,
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
    padding: '5px 8px',
    border: '1px solid #D0D0D0',
  };
  const tdBase: React.CSSProperties = { border: '1px solid #D0D0D0', padding: '3px 8px', fontSize: '13px' };
  const tdRight: React.CSSProperties = { ...tdBase, textAlign: 'right' };

  return (
    <div className="dashboard-table-section" style={{ marginBottom: '24px' }}>
      <div style={{
        backgroundColor: headerBg,
        color: '#fff',
        fontWeight: 'bold',
        padding: '6px 12px',
        fontSize: '14px',
      }}>
        {title}
      </div>
      <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: '13px', tableLayout: 'fixed' }}>
        <colgroup>
          <col style={{ width: '220px' }} />
          <col />
          <col />
          <col />
          <col />
        </colgroup>
        <thead>
          <tr>
            {COLS[type].map((c) => (
              <th key={c} style={thStyle}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.stageName} style={{ backgroundColor: i % 2 === 0 ? '#FFFFFF' : '#F5F5F5' }}>
              <td style={tdBase}>{r.stageName}</td>
              <td style={tdRight}>{r.count}</td>
              <td style={tdRight}>{r.ge}</td>
              <td style={tdRight}>{formatCurrency(r.profit)}</td>
              <td style={tdRight}>{formatPercent(r.rentability)}</td>
            </tr>
          ))}
          <tr style={{ backgroundColor: '#FFFF99', fontWeight: 'bold' }}>
            <td style={tdBase}>Итог:</td>
            <td style={tdRight}>{totalCount}</td>
            <td style={tdRight}>{totalGe}</td>
            <td style={tdRight}>{formatCurrency(totalProfit)}</td>
            <td style={tdRight}>{formatPercent(totalRentability)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

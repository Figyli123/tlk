import React, { useState } from 'react';
import { BitrixUser } from '../types';
import { RangeType } from '../hooks/useFilters';

interface FiltersProps {
  users: BitrixUser[] | undefined;
  userIds: string[];
  setUserIds: (ids: string[]) => void;
  rangeType: RangeType;
  setRangeType: (type: RangeType) => void;
  dateFrom: string;
  setDateFrom: (date: string) => void;
  dateTo: string;
  setDateTo: (date: string) => void;
}

export function Filters({
  users = [],
  userIds,
  setUserIds,
  rangeType,
  setRangeType,
  dateFrom,
  setDateFrom,
  dateTo,
  setDateTo,
}: FiltersProps) {
  const [isKamMenuOpen, setIsKamMenuOpen] = useState(false);

  const toggleUser = (id: string) => {
    setUserIds(
      userIds.includes(id)
        ? userIds.filter(selectedId => selectedId !== id)
        : [...userIds, id],
    );
  };

  const selectedUsers = users.filter(user => userIds.includes(user.ID));
  const kamLabel = selectedUsers.length === 0
    ? 'КАМ: Все'
    : selectedUsers.length === 1
      ? `КАМ: ${selectedUsers[0].NAME} ${selectedUsers[0].LAST_NAME}`.trim()
      : `КАМ: выбрано ${selectedUsers.length}`;
  
  const handleTypeChange = (type: RangeType) => {
    setRangeType(type);
  };
  
  let rangeDescription = '';
  if (rangeType === 'week') rangeDescription = 'текущей недели';
  else if (rangeType === 'month') rangeDescription = 'текущего месяца';
  else if (rangeType === 'previousMonth') rangeDescription = 'прошлого месяца';
  else rangeDescription = `периода с ${dateFrom} по ${dateTo}`;

  return (
    <div style={{ backgroundColor: '#fff', padding: '12px', borderBottom: '1px solid #E0E0E0', marginBottom: '16px' }}>
      <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setIsKamMenuOpen(open => !open)}
            aria-expanded={isKamMenuOpen}
            style={{
              minWidth: '220px',
              padding: '7px 12px',
              border: '1px solid #D0D0D0',
              borderRadius: '4px',
              background: '#fff',
              outline: 'none',
              cursor: 'pointer',
              textAlign: 'left',
              fontSize: '14px',
            }}
          >
            {kamLabel} <span style={{ float: 'right', marginLeft: '12px' }}>▾</span>
          </button>
          {isKamMenuOpen && (
            <div
              style={{
                position: 'absolute',
                zIndex: 10,
                top: 'calc(100% + 4px)',
                left: 0,
                minWidth: '280px',
                maxHeight: '260px',
                overflowY: 'auto',
                padding: '8px',
                background: '#fff',
                border: '1px solid #D0D0D0',
                borderRadius: '4px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)',
              }}
            >
              <label style={{ display: 'flex', gap: '8px', alignItems: 'center', padding: '5px 4px', borderBottom: '1px solid #E5E5E5', marginBottom: '4px', fontWeight: 500 }}>
                <input
                  type="checkbox"
                  checked={userIds.length === 0}
                  onChange={() => setUserIds([])}
                />
                Все КАМы
              </label>
              {users.map(user => (
                <label key={user.ID} style={{ display: 'flex', gap: '8px', alignItems: 'center', padding: '5px 4px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={userIds.includes(user.ID)}
                    onChange={() => toggleUser(user.ID)}
                  />
                  {user.NAME} {user.LAST_NAME}
                </label>
              ))}
              {users.length === 0 && (
                <div style={{ padding: '6px 4px', color: '#666' }}>Нет КАМов со сделками</div>
              )}
            </div>
          )}
        </div>
        
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button 
            onClick={() => handleTypeChange('week')}
            style={{
              padding: '6px 12px',
              border: '1px solid #D0D0D0',
              borderRadius: '4px',
              background: rangeType === 'week' ? '#4472C4' : '#fff',
              color: rangeType === 'week' ? '#fff' : '#000',
              cursor: 'pointer',
              fontWeight: rangeType === 'week' ? '500' : 'normal'
            }}
          >
            Текущая неделя
          </button>
          <button 
            onClick={() => handleTypeChange('month')}
            style={{
              padding: '6px 12px',
              border: '1px solid #D0D0D0',
              borderRadius: '4px',
              background: rangeType === 'month' ? '#4472C4' : '#fff',
              color: rangeType === 'month' ? '#fff' : '#000',
              cursor: 'pointer',
              fontWeight: rangeType === 'month' ? '500' : 'normal'
            }}
          >
            Текущий месяц
          </button>
          <button 
            onClick={() => handleTypeChange('previousMonth')}
            style={{
              padding: '6px 12px',
              border: '1px solid #D0D0D0',
              borderRadius: '4px',
              background: rangeType === 'previousMonth' ? '#4472C4' : '#fff',
              color: rangeType === 'previousMonth' ? '#fff' : '#000',
              cursor: 'pointer',
              fontWeight: rangeType === 'previousMonth' ? '500' : 'normal'
            }}
          >
            Прошлый месяц
          </button>
          <button 
            onClick={() => handleTypeChange('custom')}
            style={{
              padding: '6px 12px',
              border: '1px solid #D0D0D0',
              borderRadius: '4px',
              background: rangeType === 'custom' ? '#4472C4' : '#fff',
              color: rangeType === 'custom' ? '#fff' : '#000',
              cursor: 'pointer',
              fontWeight: rangeType === 'custom' ? '500' : 'normal'
            }}
          >
            Произвольный
          </button>
        </div>
        
        {rangeType === 'custom' && (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input 
              type="date" 
              value={dateFrom} 
              onChange={e => setDateFrom(e.target.value)} 
              style={{ padding: '5px', border: '1px solid #D0D0D0', borderRadius: '4px' }} 
            />
            <span>—</span>
            <input 
              type="date" 
              value={dateTo} 
              onChange={e => setDateTo(e.target.value)} 
              style={{ padding: '5px', border: '1px solid #D0D0D0', borderRadius: '4px' }} 
            />
          </div>
        )}
      </div>
      
      <div style={{ marginTop: '12px', color: '#E67E00', fontStyle: 'italic', fontSize: '13px' }}>
        Диапазон: Отчет в рамках {rangeDescription}
      </div>
    </div>
  );
}

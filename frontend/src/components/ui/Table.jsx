import React from 'react';
import './Table.css';

export const Table = ({ children, className = '' }) => (
  <div className={`table-container ${className}`}>
    <table className="table">
      {children}
    </table>
  </div>
);

export const TableHeader = ({ children }) => (
  <thead className="table-header">
    <tr>{children}</tr>
  </thead>
);

export const TableBody = ({ children }) => (
  <tbody className="table-body">
    {children}
  </tbody>
);

export const TableRow = ({ children, className = '', onClick }) => (
  <tr 
    className={`table-row ${onClick ? 'table-row-clickable' : ''} ${className}`}
    onClick={onClick}
  >
    {children}
  </tr>
);

export const TableHead = ({ children, className = '' }) => (
  <th className={`table-head ${className}`}>
    {children}
  </th>
);

export const TableCell = ({ children, className = '' }) => (
  <td className={`table-cell ${className}`}>
    {children}
  </td>
);

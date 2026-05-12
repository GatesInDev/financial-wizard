import { Currency } from '../types/transaction';

/**
 * Format a number as BRL currency
 */
export const formatBRL = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  }).format(value);
};

/**
 * Format a number as USD currency
 */
export const formatUSD = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(value);
};

/**
 * Format currency by type
 */
export const formatCurrency = (value: number, currency: Currency = 'BRL'): string => {
  return currency === 'BRL' ? formatBRL(value) : formatUSD(value);
};

/**
 * Format a short date (e.g. "11 mai")
 */
export const formatShortDate = (isoDate: string): string => {
  const date = new Date(isoDate);
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
};

/**
 * Format a full date (e.g. "11 de maio de 2026")
 */
export const formatFullDate = (isoDate: string): string => {
  const date = new Date(isoDate);
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
};

/**
 * Get month/year label
 */
export const formatMonthYear = (date: Date = new Date()): string => {
  return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
};

/**
 * Capitalize first letter
 */
export const capitalize = (str: string): string =>
  str.charAt(0).toUpperCase() + str.slice(1);

/**
 * Get initials from name
 */
export const getInitials = (name: string): string => {
  const parts = name.trim().split(' ');
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.substring(0, 2).toUpperCase();
};

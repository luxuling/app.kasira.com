export const inputToDecimal = (input: string): string => {
  let inputStr = input

  const isMinus = inputStr.startsWith('-');
  if (isMinus) inputStr = inputStr.replace('-', '');

  const [integerPart, decimalPart] = inputStr.split(',');

  const cleanInteger = integerPart.replace(/[^\d]/g, '');
  const formattedInteger = cleanInteger.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  const result =
    decimalPart !== undefined ? `${formattedInteger},${decimalPart}` : formattedInteger;

  return isMinus && formattedInteger ? `-${result}` : result;
};

export const decimalToInput = (input: number): string => {
  if (!input && input !== 0) return '';
  let inputStr = input.toString();
  const isMinus = inputStr.startsWith('-');
  if (isMinus) inputStr = inputStr.replace('-', '');
  inputStr = inputStr.replace(',', '.');
  const [integerPart, decimalPart] = inputStr.split('.');
  const cleanInteger = integerPart.replace(/[^\d]/g, '');
  const formattedInteger = cleanInteger.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  const limitedDecimal = decimalPart !== undefined ? decimalPart.slice(0, 2) : undefined;

  const result =
    limitedDecimal !== undefined ? `${formattedInteger},${limitedDecimal}` : formattedInteger;
  return isMinus && formattedInteger ? `-${result}` : result;
};

export const decimalInputToNumber = (num: string): number => {
  if (!num) return 0;

  const normalized = num.replace(/\./g, '').replace(',', '.');

  return parseFloat(normalized) || 0;
};

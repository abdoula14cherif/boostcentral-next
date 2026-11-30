const decimal = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });
const integer = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const day = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });

export const formatNumber = (value: number) => decimal.format(value);
export const formatInteger = (value: number) => integer.format(value);
export const formatFcfa = (value: number) => `${integer.format(value)} FCFA`;
export const formatDay = (value: string | Date) => day.format(new Date(value));

const dateTime = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export const formatDateTime = (value: string | Date) => dateTime.format(new Date(value));

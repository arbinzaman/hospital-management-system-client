const formatDate = (date) => {
  if (!date) return "N/A";
  const newDate = new Date(date);
  if (Number.isNaN(newDate.getTime())) return "N/A";
  const options = { year: "numeric", month: "short", day: "numeric" };
  return newDate.toLocaleDateString("en-US", options);
};

export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return `${num.toLocaleString("en-US")}৳`;
};

export default formatDate;

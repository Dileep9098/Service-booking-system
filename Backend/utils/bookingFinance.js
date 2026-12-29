export const calculateAdvancePaise = ({ initialEstimatePaise, advancePercentage = 20 }) => {
  if (!Number.isSafeInteger(initialEstimatePaise) || initialEstimatePaise < 0) {
    throw new Error("initialEstimatePaise must be a non-negative integer");
  }
  if (
    !Number.isFinite(advancePercentage) ||
    advancePercentage < 0 ||
    advancePercentage > 100
  ) {
    throw new Error("advancePercentage must be between 0 and 100");
  }
  return Math.round((initialEstimatePaise * advancePercentage) / 100);
};

// A non-UTC zone makes local-vs-UTC date bugs visible in tests.
module.exports = () => {
  process.env.TZ = 'America/New_York';
};

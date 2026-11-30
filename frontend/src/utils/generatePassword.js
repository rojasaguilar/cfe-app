export const generatePassword = (length = 16) => {
  const groups = [
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    "abcdefghijklmnopqrstuvwxyz",
    "0123456789",
    "!@#$%&*",
  ];

  const chars = groups.join("");

  const randomIndex = (max) => {
    const values = new Uint32Array(1);
    const limit = Math.floor(2 ** 32 / max) * max;

    do {
      crypto.getRandomValues(values);
    } while (values[0] >= limit);

    return values[0] % max;
  };

  length = Math.max(length, groups.length);

  const password = groups.map(
    (group) => group[randomIndex(group.length)]
  );

  while (password.length < length) {
    password.push(chars[randomIndex(chars.length)]);
  }

  for (let i = password.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [password[i], password[j]] = [password[j], password[i]];
  }

  return password.join("");
};
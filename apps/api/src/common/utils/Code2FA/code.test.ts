function GenerateCode(length: number): Array<number> {
  const code: Array<number> = [];
  for (let i = 0; i < length; i++) {
    code.push(Math.floor(100000 + Math.random() * 900000));
  }
  return code;
}

console.log(GenerateCode(6));
// node .\common\utils\Code2FA\code.test.ts

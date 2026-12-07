import readline from 'node:readline';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question("enter n: ", (input) => {
    let n = Number(input);
    let bin = "";

    while (n > 0) {
        const a = n % 2;
        n = Math.floor(n / 2);
        bin += a.toString();
    }

    console.log(bin.split("").reverse().join(""));
    rl.close();
});
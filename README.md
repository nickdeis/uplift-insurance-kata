## Starting

```sh
nvm use 24 # Use nodejs v24+
npm start
```

## Choices (and why I made them)

### Using nodejs typescript runner

To be quite honest, I just love showing people this feature of nodejs

### Using a service oriented pattern

I debated about this one, but I felt like having a big `POLICIES` map didn't feel like I was accomplishing the task

### Going with a rule engine

Whenever I see rules, I see a rule engine. It organizes logic into one place while separating concerns into functions.

## What I do if I had more time

Probably focus on making the rule engine multi-threaded/multi-process.

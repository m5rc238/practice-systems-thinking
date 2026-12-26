import { clamp, evaluateTargetZone, loop, num } from './simulator';
import { ControlValues, LevelDefinition, SimulationPoint } from './types';

export const LEVELS: LevelDefinition[] = [
  // =========================================================================
  // CHAPTER 1: STOCKS & FLOWS — THE LEAKY BATHTUB
  // =========================================================================
  {
    id: 1,
    chapter: 1,
    chapterTitle: 'Stocks & Flows',
    title: 'Fill the Tub',
    concept: 'Stock & Inflow',
    theme: 'bathtub',
    stockName: 'Water Level',
    stockUnit: 'L',
    timeUnit: 'min',
    totalSteps: 20,
    yMin: 0,
    yMax: 100,
    initialStock: 20,
    intro:
      'Every system begins with a Stock — something you can count or measure at a moment in time, like liters of water in a tub. Flows change a stock over time, never instantaneously.',
    goalText: 'Open the faucet valve so the tub reaches 60–80 L at minute 20 without overflowing (100 L).',
    insight:
      'Stocks have memory and inertia: they integrate inflows over time. A steady 2.5 L/min inflow adds 50 L over 20 minutes.',
    hint: 'You start at 20 L and have 20 minutes. To add about 50 L, try setting the faucet near 2.5 L/min.',
    targetZone: { startStep: 18, endStep: 20, min: 60, max: 80, label: 'Comfy Bath (60–80 L)' },
    dangerMax: 99,
    controls: [
      {
        kind: 'slider',
        id: 'inflow',
        label: 'Faucet Inflow Valve',
        unit: 'L/min',
        min: 0,
        max: 6,
        step: 0.5,
        defaultValue: 0.5,
        hint: 'Adds liters of water every minute.',
      },
    ],
    simulate: (values: ControlValues) => {
      const inflow = num(values, 'inflow', 0.5);
      const points: SimulationPoint[] = [];
      let stock = 20;
      for (let t = 0; t <= 20; t++) {
        points.push({ step: t, stock, inflow, outflow: 0 });
        stock = clamp(stock + inflow, 0, 105);
      }
      return evaluateTargetZone(points, LEVELS[0].targetZone, {
        dangerMax: 99,
        successMessage: 'Perfect warm bath! You accumulated the exact right stock over time.',
        tooLowMessage: 'Too shallow! Open the faucet valve a bit more so water accumulates faster.',
        tooHighMessage: 'Splash! The tub got too full (or overflowed). Turn the faucet down.',
      });
    },
  },

  {
    id: 2,
    chapter: 1,
    chapterTitle: 'Stocks & Flows',
    title: 'Dynamic Equilibrium',
    concept: 'Inflow = Outflow',
    theme: 'bathtub',
    stockName: 'Water Level',
    stockUnit: 'L',
    timeUnit: 'min',
    totalSteps: 20,
    yMin: 0,
    yMax: 100,
    initialStock: 50,
    intro:
      'Uh oh — the plug is loose and water is draining at a constant 4 L/min! When Inflow equals Outflow, the stock stays completely flat even though water is constantly rushing through.',
    goalText: 'Match the faucet to the drain so the water holds steady between 45–55 L for all 20 minutes.',
    insight:
      'A flat line does not mean nothing is happening! Dynamic equilibrium happens whenever total inflows equal total outflows.',
    hint: 'The drain removes 4 L/min. Set the faucet inflow to match it!',
    targetZone: { startStep: 4, endStep: 20, min: 45, max: 55, label: 'Equilibrium (45–55 L)' },
    dangerMax: 99,
    dangerMin: 1,
    controls: [
      {
        kind: 'slider',
        id: 'inflow',
        label: 'Faucet Inflow Valve',
        unit: 'L/min',
        min: 0,
        max: 8,
        step: 0.5,
        defaultValue: 2,
      },
      {
        kind: 'slider',
        id: 'drain',
        label: 'Leaky Drain Outflow',
        unit: 'L/min',
        min: 0,
        max: 8,
        step: 0.5,
        defaultValue: 4,
        locked: true,
        hint: 'Fixed leak rate — match this flow to hold the stock steady.',
      },
    ],
    simulate: (values: ControlValues) => {
      const inflow = num(values, 'inflow', 2);
      const outflow = 4;
      const points: SimulationPoint[] = [];
      let stock = 50;
      for (let t = 0; t <= 20; t++) {
        points.push({ step: t, stock, inflow, outflow });
        stock = clamp(stock + inflow - outflow, 0, 105);
      }
      return evaluateTargetZone(points, LEVELS[1].targetZone, {
        dangerMax: 99,
        dangerMin: 1,
        successMessage: 'Dynamic equilibrium achieved! Inflow = Outflow keeps the stock flat.',
        tooLowMessage: 'Outflow is winning — the tub is draining down. Increase the faucet.',
        tooHighMessage: 'Inflow is greater than outflow — the water keeps rising. Dial back the faucet.',
        collapsedMessage: 'The tub drained completely dry! Turn up the faucet to match the 4 L/min leak.',
      });
    },
  },

  {
    id: 3,
    chapter: 1,
    chapterTitle: 'Stocks & Flows',
    title: 'Gravity & Pressure',
    concept: 'Stock-Dependent Outflow',
    theme: 'bathtub',
    stockName: 'Water Level',
    stockUnit: 'L',
    timeUnit: 'min',
    totalSteps: 30,
    yMin: 0,
    yMax: 100,
    initialStock: 30,
    intro:
      'In real life, deeper water creates more pressure, so the drain flows faster when the tub is fuller (10% of the water drains each minute). That means the tub naturally seeks an equilibrium!',
    goalText: 'Tune the faucet so the water settles into equilibrium between 65–75 L during minutes 20–30.',
    insight:
      'When outflow = 10% of stock, equilibrium happens when 0.10 × Stock = Inflow. A 7 L/min inflow naturally settles right at 70 L!',
    hint: 'At 70 L, a 10% drain removes 7 L/min. What inflow balances 7 L/min?',
    targetZone: { startStep: 20, endStep: 30, min: 65, max: 75, label: 'Natural Equilibrium (65–75 L)' },
    dangerMax: 99,
    controls: [
      {
        kind: 'slider',
        id: 'inflow',
        label: 'Faucet Inflow Valve',
        unit: 'L/min',
        min: 0,
        max: 11,
        step: 0.5,
        defaultValue: 3,
      },
    ],
    simulate: (values: ControlValues) => {
      const inflow = num(values, 'inflow', 3);
      const points: SimulationPoint[] = [];
      let stock = 30;
      for (let t = 0; t <= 30; t++) {
        const outflow = stock * 0.1;
        points.push({ step: t, stock, inflow, outflow });
        stock = clamp(stock + inflow - outflow, 0, 105);
      }
      return evaluateTargetZone(points, LEVELS[2].targetZone, {
        dangerMax: 99,
        successMessage: 'Nice! Even with no thermostat, proportional outflow creates a natural balancing effect.',
        tooLowMessage: 'Equilibrium settled too low — open the faucet higher to raise the balance point.',
        tooHighMessage: 'Equilibrium settled too high — reduce the faucet inflow slightly.',
      });
    },
  },

  // =========================================================================
  // CHAPTER 2: BALANCING LOOPS (B) — THE COZY GREENHOUSE
  // =========================================================================
  {
    id: 4,
    chapter: 2,
    chapterTitle: 'Balancing Loops (B)',
    title: 'Wire the Thermostat',
    concept: 'Balancing Feedback',
    theme: 'greenhouse',
    stockName: 'Greenhouse Temp',
    stockUnit: '°C',
    timeUnit: 'hr',
    totalSteps: 30,
    yMin: 0,
    yMax: 45,
    initialStock: 12,
    intro:
      'Your orchids are shivering at 12°C while frosty 10°C air steals heat outside. Wire the temperature sensor to the heater to create a Balancing Loop (B) that closes the gap to your target!',
    goalText: 'Wire the correct feedback polarity and set the thermostat so temp stays 22–26°C from hour 12–30.',
    insight:
      'Balancing loops (B) are goal-seeking: when temp is below target, heat turns UP; as temp nears target, heat eases OFF. Wiring a Reinforcing (+) loop by mistake causes runaway overheating!',
    hint: 'Choose "Balancing (−)" for the thermostat wire, and set the target around 25–26°C (slightly above 24°C to offset outdoor heat loss).',
    targetZone: { startStep: 12, endStep: 30, min: 22, max: 26, label: 'Orchid Comfort (22–26°C)' },
    dangerMax: 42,
    controls: [
      {
        kind: 'loop',
        id: 'thermostatLoop',
        label: 'Sensor → Heater Feedback',
        fromLabel: 'Temp Sensor',
        toLabel: 'Heater Valve',
        allowed: ['off', 'balancing', 'reinforcing'],
        defaultValue: 'off',
        hint: 'Balancing (−) opposes the gap; Reinforcing (+) amplifies heat.',
      },
      {
        kind: 'slider',
        id: 'setpoint',
        label: 'Target Setpoint',
        unit: '°C',
        min: 15,
        max: 32,
        step: 1,
        defaultValue: 20,
      },
    ],
    simulate: (values: ControlValues) => {
      const mode = loop(values, 'thermostatLoop', 'off');
      const setpoint = num(values, 'setpoint', 20);
      const ambient = 10;
      const points: SimulationPoint[] = [];
      let temp = 12;
      for (let t = 0; t <= 30; t++) {
        const heatLoss = (temp - ambient) * 0.1;
        let heater = 0;
        if (mode === 'balancing') {
          heater = Math.max(0, (setpoint - temp) * 0.45);
        } else if (mode === 'reinforcing') {
          heater = Math.max(0, (temp - 8) * 0.25);
        }
        points.push({ step: t, stock: temp, inflow: heater, outflow: heatLoss, secondary: ambient });
        temp = clamp(temp + heater - heatLoss, 0, 48);
      }
      return evaluateTargetZone(points, LEVELS[3].targetZone, {
        dangerMax: 42,
        successMessage: 'Orchids are thriving! Your Balancing Loop automatically tracks the target.',
        tooLowMessage:
          mode === 'off'
            ? 'The heater wire is disconnected! Wire a Balancing (−) loop to warm the greenhouse.'
            : 'Still a little chilly — raise the Target Setpoint slightly to counter outdoor heat loss.',
        tooHighMessage:
          mode === 'reinforcing'
            ? 'Whoa! Reinforcing (+) feedback made heat trigger MORE heat — runaway greenhouse!'
            : 'Too toasty! Lower the Target Setpoint.',
      });
    },
  },

  {
    id: 5,
    chapter: 2,
    chapterTitle: 'Balancing Loops (B)',
    title: 'Weather the Blizzard',
    concept: 'Disturbance & Loop Strength',
    theme: 'greenhouse',
    stockName: 'Greenhouse Temp',
    stockUnit: '°C',
    timeUnit: 'hr',
    totalSteps: 30,
    yMin: 0,
    yMax: 40,
    initialStock: 24,
    intro:
      'At hour 10, a sudden blizzard drops outside temperatures from 10°C down to −5°C! A weak balancing loop gets dragged off target by external shocks — strengthen the loop or add insulation.',
    goalText: 'Keep the greenhouse between 20–26°C from hour 8–30 right through the blizzard.',
    insight:
      'Stronger balancing feedback (higher gain) and lower leakage (insulation) make a system resilient to external disturbances.',
    hint: 'Increase Heater Power (Gain) to at least 0.40 and/or add Glass Insulation so the blizzard cannot pull the temperature below 20°C.',
    targetZone: { startStep: 8, endStep: 30, min: 20, max: 26, label: 'Safe Zone (20–26°C)' },
    dangerMax: 38,
    controls: [
      {
        kind: 'slider',
        id: 'gain',
        label: 'Heater Gain (Loop Strength)',
        unit: 'x',
        min: 0.1,
        max: 0.7,
        step: 0.05,
        defaultValue: 0.15,
        hint: 'How strongly the heater responds to a temperature drop.',
      },
      {
        kind: 'slider',
        id: 'insulation',
        label: 'Glass Insulation',
        unit: '%',
        min: 0,
        max: 70,
        step: 10,
        defaultValue: 10,
        hint: 'Slows down heat escaping into the blizzard.',
      },
    ],
    simulate: (values: ControlValues) => {
      const gain = num(values, 'gain', 0.15);
      const insulation = num(values, 'insulation', 10);
      const setpoint = 25;
      const lossRate = 0.16 * (1 - insulation / 100);
      const points: SimulationPoint[] = [];
      let temp = 24;
      for (let t = 0; t <= 30; t++) {
        const ambient = t >= 10 ? -5 : 10;
        const heatLoss = (temp - ambient) * lossRate;
        const heater = Math.max(0, (setpoint - temp) * gain);
        points.push({
          step: t,
          stock: temp,
          inflow: heater,
          outflow: heatLoss,
          secondary: ambient,
          eventLabel: t === 10 ? 'Blizzard (−5°C)' : undefined,
        });
        temp = clamp(temp + heater - heatLoss, 0, 42);
      }
      return evaluateTargetZone(points, LEVELS[4].targetZone, {
        dangerMax: 38,
        successMessage: 'Blizzard defeated! Strong balancing feedback + insulation kept the plants cozy.',
        tooLowMessage: 'The blizzard dragged the temperature below 20°C! Boost Heater Gain or Insulation.',
        tooHighMessage: 'Overheated! Ease back slightly.',
      });
    },
  },

  // =========================================================================
  // CHAPTER 3: REINFORCING LOOPS (R) — THE NEIGHBORHOOD BAKERY
  // =========================================================================
  {
    id: 6,
    chapter: 3,
    chapterTitle: 'Reinforcing Loops (R)',
    title: 'Word of Mouth',
    concept: 'Reinforcing Feedback (R)',
    theme: 'bakery',
    stockName: 'Regular Customers',
    stockUnit: 'fans',
    timeUnit: 'wk',
    totalSteps: 25,
    yMin: 0,
    yMax: 150,
    initialStock: 10,
    intro:
      'You just opened a sourdough bakery with 10 regulars. Each week, 8% drift away — unless happy regulars bring their friends! Wire a Reinforcing Loop (R) to spark exponential growth.',
    goalText: 'Wire the referral loop and tune the referral rate to reach 80–135 regulars by weeks 22–25.',
    insight:
      'Reinforcing loops (R) compound: the bigger the stock, the bigger the inflow. That produces the classic upward-curving exponential hockey stick!',
    hint: 'Wire "Reinforcing (+)" so customers bring more customers, then set Referral Rate around 16–18%.',
    targetZone: { startStep: 22, endStep: 25, min: 80, max: 135, label: 'Thriving Bakery (80–135)' },
    dangerMax: 148,
    controls: [
      {
        kind: 'loop',
        id: 'referralLoop',
        label: 'Customers → Word of Mouth',
        fromLabel: 'Regulars',
        toLabel: 'New Fans',
        allowed: ['off', 'balancing', 'reinforcing'],
        defaultValue: 'off',
      },
      {
        kind: 'slider',
        id: 'referralRate',
        label: 'Referral Strength',
        unit: '%/wk',
        min: 0,
        max: 26,
        step: 1,
        defaultValue: 10,
      },
    ],
    simulate: (values: ControlValues) => {
      const mode = loop(values, 'referralLoop', 'off');
      const rate = num(values, 'referralRate', 10) / 100;
      const points: SimulationPoint[] = [];
      let fans = 10;
      for (let t = 0; t <= 25; t++) {
        const churn = fans * 0.08;
        let referrals = 0;
        if (mode === 'reinforcing') {
          referrals = fans * rate;
        } else if (mode === 'balancing') {
          referrals = Math.max(0, (30 - fans) * rate);
        }
        points.push({ step: t, stock: fans, inflow: referrals, outflow: churn });
        fans = clamp(fans + referrals - churn, 0, 155);
      }
      return evaluateTargetZone(points, LEVELS[5].targetZone, {
        dangerMax: 148,
        successMessage: 'Croissants are flying off the shelves! Classic reinforcing exponential growth.',
        tooLowMessage:
          mode !== 'reinforcing'
            ? 'Without a Reinforcing (+) loop, word of mouth cannot compound! Wire Reinforcing (+).'
            : 'Growing too slowly to hit 80 regulars — bump up the Referral Strength.',
        tooHighMessage: 'Whoa — lines out the block! Exponential growth overshot 148 capacity. Dial back the rate slightly.',
      });
    },
  },

  {
    id: 7,
    chapter: 3,
    chapterTitle: 'Reinforcing Loops (R)',
    title: 'Cross the Tipping Point',
    concept: 'Virtuous vs. Vicious Cycle',
    theme: 'bakery',
    stockName: 'Regular Customers',
    stockUnit: 'fans',
    timeUnit: 'wk',
    totalSteps: 28,
    yMin: 0,
    yMax: 150,
    initialStock: 20,
    intro:
      'A rival café opened nearby, pulling away 3 regulars every week plus 6% natural churn. Right now the bakery is trapped in a vicious downward spiral. Push the reinforcing loop past the tipping point!',
    goalText: 'Flip decline into growth and reach 75–145 regulars during weeks 24–28 without collapsing to 0.',
    insight:
      'Reinforcing loops work in BOTH directions: if outflow beats inflow, you spiral down; cross the tipping point where inflow beats outflow, and growth takes off!',
    hint: 'Boost Referral Strength (around 15–20%) and turn up Loyalty Card (30–50%) so net growth turns positive right from week 0.',
    targetZone: { startStep: 24, endStep: 28, min: 75, max: 145, label: 'Self-Sustaining (75–145)' },
    dangerMin: 1,
    controls: [
      {
        kind: 'slider',
        id: 'referralRate',
        label: 'Referral Strength (R)',
        unit: '%/wk',
        min: 5,
        max: 28,
        step: 1,
        defaultValue: 10,
      },
      {
        kind: 'slider',
        id: 'loyalty',
        label: 'Loyalty Card (Cuts Churn)',
        unit: '%',
        min: 0,
        max: 60,
        step: 10,
        defaultValue: 0,
      },
    ],
    simulate: (values: ControlValues) => {
      const rate = num(values, 'referralRate', 10) / 100;
      const loyalty = num(values, 'loyalty', 0) / 100;
      const points: SimulationPoint[] = [];
      let fans = 20;
      for (let t = 0; t <= 28; t++) {
        const inflow = fans * rate * Math.max(0.15, 1 - fans / 170);
        const outflow = (3 + fans * 0.06) * (1 - loyalty * 0.7);
        points.push({ step: t, stock: fans, inflow, outflow });
        fans = clamp(fans + inflow - outflow, 0, 150);
      }
      return evaluateTargetZone(points, LEVELS[6].targetZone, {
        dangerMin: 1,
        successMessage: 'Tipping point crossed! You flipped a vicious decline into a virtuous growth cycle.',
        tooLowMessage: 'Not quite enough momentum to reach 75 regulars — raise referrals or loyalty.',
        tooHighMessage: 'Reached max neighborhood capacity! Trim referrals slightly.',
        collapsedMessage: 'Vicious cycle! Outflow beat inflow and the bakery emptied out. Raise referrals & loyalty.',
      });
    },
  },

  // =========================================================================
  // CHAPTER 4: DELAYS & OSCILLATION — THE SHOWER & SUPPLY CHAIN
  // =========================================================================
  {
    id: 8,
    chapter: 4,
    chapterTitle: 'Delays & Oscillation',
    title: 'The Impatient Shower',
    concept: 'Delays + Aggression = Oscillation',
    theme: 'shower',
    stockName: 'Shower Temp',
    stockUnit: '°C',
    timeUnit: 'sec',
    totalSteps: 36,
    yMin: 15,
    yMax: 65,
    initialStock: 24,
    intro:
      'Ever stepped into a hotel shower where the hot water takes 3 seconds to travel up the pipe? Crank the knob impatiently and you bounce wildly between freezing cold and scalding hot!',
    goalText: 'Tame the oscillation so the shower settles smoothly between 37–43°C during seconds 18–36.',
    insight:
      'A balancing loop WITH a delay oscillates whenever you react faster than the delay! Slowing your reaction speed (patience) lets the delayed pipe catch up smoothly.',
    hint: 'You cannot change the 3-second pipe delay here — turn DOWN your Reaction Speed (around 0.15–0.22) so you stop overshooting!',
    targetZone: { startStep: 18, endStep: 36, min: 37, max: 43, label: 'Just Right (37–43°C)' },
    controls: [
      {
        kind: 'slider',
        id: 'reaction',
        label: 'Knob Reaction Speed',
        unit: 'x',
        min: 0.05,
        max: 0.65,
        step: 0.05,
        defaultValue: 0.55,
        hint: 'How aggressively you twist the faucet when water feels off-target.',
      },
      {
        kind: 'slider',
        id: 'delay',
        label: 'Hot Pipe Delay',
        unit: 'sec',
        min: 1,
        max: 5,
        step: 1,
        defaultValue: 3,
        locked: true,
        hint: 'Fixed plumbing delay between turning the knob and feeling the water.',
      },
    ],
    simulate: (values: ControlValues) => {
      const reaction = num(values, 'reaction', 0.55);
      const delay = 3;
      const target = 40;
      const points: SimulationPoint[] = [];
      const pipe: number[] = Array(delay).fill(24);
      let valveTemp = 24;

      for (let t = 0; t <= 36; t++) {
        const feltTemp = pipe[0];
        const gap = target - feltTemp;
        const nextValve = clamp(valveTemp + gap * reaction, 16, 64);
        points.push({
          step: t,
          stock: feltTemp,
          inflow: Math.max(0, nextValve - valveTemp),
          outflow: Math.max(0, valveTemp - nextValve),
          secondary: nextValve,
        });
        valveTemp = nextValve;
        pipe.shift();
        pipe.push(valveTemp);
      }
      return evaluateTargetZone(points, LEVELS[7].targetZone, {
        maxOscillation: 4,
        successMessage: 'Ah, blissful warm water! Patience damped the delayed feedback loop.',
        tooLowMessage: 'Too slow to warm up by second 18 — nudge Reaction Speed up slightly.',
        tooHighMessage: 'Scalding hot! Turn down Reaction Speed so you stop overshooting.',
        oscillatingMessage: 'Scalding → freezing → scalding! Your reactions are faster than the 3s pipe delay. Slow down!',
      });
    },
  },

  {
    id: 9,
    chapter: 4,
    chapterTitle: 'Delays & Oscillation',
    title: 'Shorten the Pipeline',
    concept: 'Reducing System Delays',
    theme: 'bakery',
    stockName: 'Flour Inventory',
    stockUnit: 'bags',
    timeUnit: 'day',
    totalSteps: 36,
    yMin: 0,
    yMax: 110,
    initialStock: 25,
    intro:
      'Your bakery orders flour from a distant mill with a 5-day shipping delay. By the time big panic orders arrive, the storeroom overflows — classic supply-chain bullwhip oscillation!',
    goalText: 'Switch to a closer mill (shorter delay) and tune ordering so inventory stays 42–62 bags from day 14–36.',
    insight:
      'Shortening information or material delays is one of the highest-leverage ways to stabilize an oscillating system without sacrificing responsiveness.',
    hint: 'Cut Shipping Delay down to 1–2 days and keep Order Aggression moderate (0.25–0.35).',
    targetZone: { startStep: 14, endStep: 36, min: 42, max: 62, label: 'Healthy Stock (42–62)' },
    dangerMax: 105,
    dangerMin: 2,
    controls: [
      {
        kind: 'slider',
        id: 'delay',
        label: 'Mill Shipping Delay',
        unit: 'days',
        min: 1,
        max: 5,
        step: 1,
        defaultValue: 5,
      },
      {
        kind: 'slider',
        id: 'orderGain',
        label: 'Order Aggression',
        unit: 'x',
        min: 0.1,
        max: 0.6,
        step: 0.05,
        defaultValue: 0.45,
      },
    ],
    simulate: (values: ControlValues) => {
      const delay = Math.round(num(values, 'delay', 5));
      const orderGain = num(values, 'orderGain', 0.45);
      const target = 52;
      const dailyUse = 8;
      const pipeline: number[] = Array(delay).fill(dailyUse);
      const points: SimulationPoint[] = [];
      let stock = 25;

      for (let t = 0; t <= 36; t++) {
        const arriving = pipeline[0];
        const order = clamp(dailyUse + (target - stock) * orderGain, 0, 35);
        points.push({ step: t, stock, inflow: arriving, outflow: dailyUse });
        stock = clamp(stock + arriving - dailyUse, 0, 110);
        pipeline.shift();
        pipeline.push(order);
      }
      return evaluateTargetZone(points, LEVELS[8].targetZone, {
        dangerMax: 105,
        dangerMin: 2,
        maxOscillation: 12,
        successMessage: 'Smooth shelves! Shortening the delay eliminated the bullwhip effect.',
        tooLowMessage: 'Inventory is running low — shorten the delay or nudge ordering up.',
        tooHighMessage: 'Flour bags piled to the ceiling! Shorten the shipping delay and ease order aggression.',
        oscillatingMessage: 'Bullwhip oscillation! Long shipping delays make orders arrive right when you no longer need them.',
        collapsedMessage: 'Ran completely out of flour! Shorten the shipping delay.',
      });
    },
  },

  // =========================================================================
  // CHAPTER 5: SYSTEM ARCHETYPES & LEVERAGE — FOREST, COMMONS & CITY
  // =========================================================================
  {
    id: 10,
    chapter: 5,
    chapterTitle: 'Archetypes & Leverage',
    title: 'Limits to Growth',
    concept: 'S-Curve (R + B Loops)',
    theme: 'forest',
    stockName: 'Meadow Rabbits',
    stockUnit: 'rabbits',
    timeUnit: 'mo',
    totalSteps: 36,
    yMin: 0,
    yMax: 140,
    initialStock: 10,
    intro:
      'In nature, no reinforcing loop grows forever. Rabbits multiply exponentially (R), until limited meadow grass activates a Balancing Loop (B) that caps population — forming an S-curve!',
    goalText: 'Wire the Carrying Capacity (B) loop and tune Birth Rate so rabbits settle at 75–98 during months 18–36.',
    insight:
      'The "Limits to Growth" archetype pairs an accelerating R-loop with a braking B-loop. Early on R dominates (fast rise); near carrying capacity, B takes over (gentle S-curve plateau).',
    hint: 'Wire Carrying Capacity to "Balancing (−)" and set Birth Rate around 25–35%/mo.',
    targetZone: { startStep: 18, endStep: 36, min: 75, max: 98, label: 'Sustainable S-Curve (75–98)' },
    dangerMax: 125,
    controls: [
      {
        kind: 'loop',
        id: 'capacityLoop',
        label: 'Grass Limit → Birth Brake',
        fromLabel: 'Meadow Grass',
        toLabel: 'Growth Rate',
        allowed: ['off', 'balancing'],
        defaultValue: 'off',
      },
      {
        kind: 'slider',
        id: 'birthRate',
        label: 'Rabbit Birth Rate (R)',
        unit: '%/mo',
        min: 10,
        max: 55,
        step: 5,
        defaultValue: 30,
      },
    ],
    simulate: (values: ControlValues) => {
      const hasCap = loop(values, 'capacityLoop', 'off') === 'balancing';
      const r = num(values, 'birthRate', 30) / 100;
      const K = 100;
      const points: SimulationPoint[] = [];
      let rabbits = 10;

      for (let t = 0; t <= 36; t++) {
        const deathRate = 0.04;
        const effectiveGrowth = hasCap ? r * Math.max(0, 1 - rabbits / K) : r;
        const births = rabbits * effectiveGrowth;
        const deaths = rabbits * deathRate;
        points.push({ step: t, stock: rabbits, inflow: births, outflow: deaths });
        rabbits = clamp(rabbits + births - deaths, 0, 145);
      }
      return evaluateTargetZone(points, LEVELS[9].targetZone, {
        dangerMax: 125,
        successMessage: 'Textbook S-curve! Shifting dominance from R to B creates sustainable balance.',
        tooLowMessage: 'Population grew too slowly — raise the Birth Rate slightly.',
        tooHighMessage:
          !hasCap
            ? 'Unchecked exponential boom! Wire the Balancing (−) Grass Limit loop to cap growth.'
            : 'Overshot carrying capacity! Lower the Birth Rate slightly.',
      });
    },
  },

  {
    id: 11,
    chapter: 5,
    chapterTitle: 'Archetypes & Leverage',
    title: 'Tragedy of the Commons',
    concept: 'Shared Resource Governance',
    theme: 'commons',
    stockName: 'Lake Fish Stock',
    stockUnit: 'fish',
    timeUnit: 'yr',
    totalSteps: 36,
    yMin: 0,
    yMax: 110,
    initialStock: 80,
    intro:
      'Eight fishing boats share one crystal lake. Each boat catches fish independently with no feedback from the lake’s health — draining the commons to collapse! Add shared-stock quota feedback.',
    goalText: 'Wire the Catch Quota (B) loop and tune Fleet Size so the lake sustains 50–82 fish from years 14–36.',
    insight:
      'A Tragedy of the Commons happens when private reinforcing loops harvest a shared stock without a balancing feedback loop tied to the stock’s condition.',
    hint: 'Wire "Balancing (−)" for Shared Quota Feedback (boats throttle back when fish dip), and trim Fleet Size to 5–7 boats.',
    targetZone: { startStep: 14, endStep: 36, min: 50, max: 82, label: 'Thriving Commons (50–82)' },
    dangerMin: 8,
    controls: [
      {
        kind: 'loop',
        id: 'quotaLoop',
        label: 'Fish Stock → Catch Quota',
        fromLabel: 'Lake Health',
        toLabel: 'Boat Harvest',
        allowed: ['off', 'balancing'],
        defaultValue: 'off',
        hint: 'When wired, boats automatically reduce catch whenever fish stock drops.',
      },
      {
        kind: 'slider',
        id: 'boats',
        label: 'Active Fishing Boats',
        unit: 'boats',
        min: 2,
        max: 10,
        step: 1,
        defaultValue: 8,
      },
    ],
    simulate: (values: ControlValues) => {
      const hasQuota = loop(values, 'quotaLoop', 'off') === 'balancing';
      const boats = num(values, 'boats', 8);
      const K = 100;
      const points: SimulationPoint[] = [];
      let fish = 80;

      for (let t = 0; t <= 36; t++) {
        const regen = 0.28 * fish * Math.max(0, 1 - fish / K);
        const rawCatch = boats * 1.15;
        const quotaFactor = hasQuota ? clamp((fish - 25) / 55, 0, 1) : 1;
        const harvest = Math.min(fish, rawCatch * quotaFactor);
        points.push({ step: t, stock: fish, inflow: regen, outflow: harvest });
        fish = clamp(fish + regen - harvest, 0, 110);
      }
      return evaluateTargetZone(points, LEVELS[10].targetZone, {
        dangerMin: 8,
        successMessage: 'The commons is saved! Shared feedback protects the lake for every boat.',
        tooLowMessage: 'Overfishing is shrinking the lake — wire the Catch Quota (−) loop or reduce boats.',
        tooHighMessage: 'Fish population is healthy, though almost no fishing is happening — you can allow 5–7 boats with quotas.',
        collapsedMessage: 'Tragedy of the Commons! The lake collapsed. Wire Catch Quota (−) feedback to tie harvest to stock health.',
      });
    },
  },

  {
    id: 12,
    chapter: 5,
    chapterTitle: 'Archetypes & Leverage',
    title: 'The Highway Paradox',
    concept: 'Leverage Points & Induced Demand',
    theme: 'traffic',
    stockName: 'Traffic Congestion',
    stockUnit: '%',
    timeUnit: 'yr',
    totalSteps: 36,
    yMin: 0,
    yMax: 100,
    initialStock: 75,
    intro:
      'Final boss! City highways are 75% jammed. Watch what happens if you only add more Highway Lanes: congestion dips briefly, then Induced Demand attracts more drivers right back! Find the high-leverage point.',
    goalText: 'Bring congestion down to 15–35% and hold it there from years 18–36.',
    insight:
      'Donella Meadows’ Leverage Points: tweaking a parameter (adding lanes) fights a reinforcing loop of induced demand. Changing system structure (wiring transit feedback) transforms the outcome permanently!',
    hint: 'Adding lanes alone won’t work! Wire "Balancing (−)" for Congestion → Transit Mode Shift and invest 60–90% in Public Transit.',
    targetZone: { startStep: 18, endStep: 36, min: 15, max: 35, label: 'Free-Flowing City (15–35%)' },
    dangerMax: 98,
    controls: [
      {
        kind: 'slider',
        id: 'lanes',
        label: 'Highway Lanes (Low Leverage)',
        unit: 'lanes',
        min: 2,
        max: 8,
        step: 1,
        defaultValue: 4,
        hint: 'Wider roads give quick relief, but trigger induced driving demand.',
      },
      {
        kind: 'loop',
        id: 'transitLoop',
        label: 'Congestion → Transit Shift',
        fromLabel: 'Traffic',
        toLabel: 'Rail & Bikes',
        allowed: ['off', 'balancing'],
        defaultValue: 'off',
        hint: 'High leverage: gives commuters a fast alternative whenever roads fill up.',
      },
      {
        kind: 'slider',
        id: 'transit',
        label: 'Public Transit Investment',
        unit: '%',
        min: 0,
        max: 100,
        step: 10,
        defaultValue: 10,
      },
    ],
    simulate: (values: ControlValues) => {
      const lanes = num(values, 'lanes', 4);
      const hasTransitLoop = loop(values, 'transitLoop', 'off') === 'balancing';
      const transitInv = num(values, 'transit', 10) / 100;
      const points: SimulationPoint[] = [];

      // Extra lanes give an immediate initial dip, then induced demand refills capacity!
      const extraLanes = lanes - 4;
      let congestion = clamp(75 - extraLanes * 6, 30, 92);

      for (let t = 0; t <= 36; t++) {
        // Induced demand pulls congestion back toward baseline (76%) when roads look open
        const inducedDemand = Math.max(0, (78 - congestion) * (0.14 + Math.max(0, extraLanes) * 0.02));
        const baseClearance = congestion * 0.05;
        const transitShift = hasTransitLoop
          ? congestion * (0.16 + transitInv * 0.24)
          : transitInv * 3.5;

        const inflow = inducedDemand + 2.5;
        const outflow = baseClearance + transitShift;

        points.push({
          step: t,
          stock: congestion,
          inflow,
          outflow,
          secondary: lanes,
        });
        congestion = clamp(congestion + inflow - outflow, 5, 100);
      }
      return evaluateTargetZone(points, LEVELS[11].targetZone, {
        dangerMax: 98,
        successMessage: 'Master Systems Thinker! You beat induced demand with a structural leverage point.',
        tooLowMessage: 'Roads are practically empty (under 15%) — you can even save some budget!',
        tooHighMessage:
          !hasTransitLoop
            ? 'Induced demand refilled the highway! Adding lanes isn’t enough — wire the Transit Shift (−) loop.'
            : 'Still congested — boost Public Transit Investment to pull more commuters off the highway.',
      });
    },
  },
];

export function getDefaultValues(level: LevelDefinition): ControlValues {
  const values: ControlValues = {};
  for (const ctrl of level.controls) {
    values[ctrl.id] = ctrl.defaultValue;
  }
  return values;
}

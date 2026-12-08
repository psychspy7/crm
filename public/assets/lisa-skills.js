'use strict';

// CRM adaptations of the company directory, calculator and date/time skills in psychspy7/LISA-.
const LisaSkills = (() => {
  const repo = 'https://github.com/psychspy7/LISA-';
  const company = 'https://thekittycorp.com/company';
  const source = (label, url) => ({ label, url });
  const result = (text, sources = []) => ({ text, sources, focus: null });
  const trim = input => input.toLowerCase().trim();
  const regional = /\p{Script=Devanagari}|\b(?:kya|kaun|kitna|kitne|batao|dikhao|chahiye|aaj|yaar|samjhao)\b/iu;

  function adaptQuery(input) {
    let value = input;
    if (!regional.test(value)) return value;
    const phrases = [
      [/तुम्हें किसने बनाया|आपको किसने बनाया|tumhe kisne banaya/giu, 'who made you'],
      [/किट्टी कॉर्प|kitty\s+corp/giu, 'KittyCorp'],
      [/वेटेड|भारित/gu, 'weighted'],
      [/फोरकास्ट|पूर्वानुमान|bhavishyavaani/giu, 'forecast'],
      [/पाइपलाइन|deal pipeline/giu, 'pipeline'],
      [/खुले सौदे|ओपन डील|open deals/giu, 'open deals'],
      [/जीत|राजस्व|कमाई|रेवेन्यू|sales revenue/giu, 'revenue'],
      [/फ़ॉलो[ -]?अप|फॉलो[ -]?अप|follow[ -]?up/giu, 'follow up'],
      [/प्राथमिकता|ध्यान|priority/giu, 'priority'],
      [/सबसे बड़ा|सबसे बड़ी|sabse bad[ai]/giu, 'largest'],
      [/क्या बनाती है|kya banati hai|kya karta hai|kya karti hai/giu, 'what does KittyCorp build'],
      [/संपर्क|सपोर्ट/gu, 'contact'],
      [/वॉट्सऐप|व्हाट्सऐप/gu, 'WhatsApp'],
      [/ईमेल/gu, 'Email'],
      [/प्रस्ताव/gu, 'Proposal']
    ];
    for (const [pattern, english] of phrases) value = value.replace(pattern, ' ' + english + ' ');
    return value;
  }

  function directory(input) {
    const q = trim(input);
    const beta = source('LISA project and releases', repo);
    if (/who (?:made|built|created|developed) (?:you|lisa)|who are you|what(?:'s| is) your name|^(?:hey|hello|hi|namaste|नमस्ते)[!?.\s]*$/iu.test(q)) {
      return result(regional.test(q)
        ? 'Main LISA hoon, KITTY CORP aur KITTY LABS ki AI. Pipeline ka haal, kisi deal ka next step, ya KittyCorp ke products poochh lo.'
        : 'I’m LISA, built by KITTY CORP at KITTY LABS. I can brief a deal, explain your numbers, or tell you what the team is building.', [beta]);
    }
    if (/\b(?:secret\s*chat|examify|ultralink|lisa beta|kitty sentinel|kitty ai|product (?:directory|ecosystem)|(?:kittycorp|kitty corp) products)\b/u.test(q)) {
      const products = [
        [/secret\s*chat/u, 'SecretChat is KittyCorp’s separate encrypted messaging project.', 'SecretChat source', 'https://github.com/psychspy7/secret.chat'],
        [/examify/u, 'EXAMIFY is a study and exam preparation project in the KittyCorp ecosystem.', 'KittyCorp website', 'https://thekittycorp.com/'],
        [/ultralink/u, 'UltraLink is an experimental project for sending data acoustically.', 'UltraLink source', 'https://github.com/psychspy7/UltraLink'],
        [/kitty sentinel/u, 'KITTY Sentinel is a research prototype for robotics and computer-vision exploration.', 'KittyCorp profile', company],
        [/lisa|kitty ai/u, 'LISA is Kitty Labs’ AI companion in active development. The separate project includes chat, voice and a 2.5D companion stage. Its releases and current beta details are in the repo.', beta.label, beta.url]
      ];
      const match = products.find(([pattern]) => pattern.test(q));
      if (match) return result(match[1], [source(match[2], match[3])]);
      return result('The LISA project directory includes LISA, SecretChat, EXAMIFY, UltraLink and the KITTY Sentinel research prototype. Ask me about any one of them.', [beta, source('KittyCorp profile', company)]);
    }
    return null;
  }

  function clock(input) {
    const q = trim(input);
    if (!/\b(?:what(?:'s| is) the (?:time|date)|(?:current|local) (?:time|date)|time (?:now|in (?:ist|utc|india|delhi|london|new york|tokyo))|today'?s date|(?:utc|ist) time|abhi.*(?:time|samay)|aaj.*(?:date|tareekh))\b|अभी कितने बजे|आज की तारीख/u.test(q)) return null;
    const match = Object.entries({
      'utc': 'UTC', 'london': 'Europe/London', 'new york': 'America/New_York', 'tokyo': 'Asia/Tokyo'
    }).find(([label]) => q.includes(label));
    const zone = match?.[1] || 'Asia/Kolkata';
    const formatted = new Intl.DateTimeFormat('en-IN', {
      timeZone: zone, dateStyle: 'full', timeStyle: 'short'
    }).format(new Date());
    return result(formatted + ' (' + (zone === 'Asia/Kolkata' ? 'IST' : match[0].toUpperCase()) + ').');
  }

  function calculate(expression) {
    const tokens = expression.toLowerCase().replaceAll('×', '*').replaceAll('÷', '/')
      .match(/\s+|\d+(?:\.\d+)?|\.\d+|[a-z]+|[-+*/%^(),]|./gu)?.filter(token => token.trim()) || [];
    if (!tokens.length || tokens.length > 64) throw Error('Invalid expression');
    const localMath = new Map([
      ['sqrt', Math.sqrt], ['abs', Math.abs], ['floor', Math.floor], ['ceil', Math.ceil],
      ['round', Math.round], ['sin', Math.sin], ['cos', Math.cos], ['tan', Math.tan], ['log', Math.log]
    ]);
    const precedence = new Map([['+', 1], ['-', 1], ['*', 2], ['/', 2], ['%', 2], ['^', 3]]);
    let index = 0;
    function checked(value) {
      if (!Number.isFinite(value) || Math.abs(value) > 1e15) throw Error('Number out of range');
      return value;
    }
    function expect(token) {
      if (tokens[index++] !== token) throw Error('Unexpected token');
    }
    function term(level = 1) {
      const current = tokens[index++];
      let left;
      if (current === '+' || current === '-') left = (current === '-' ? -1 : 1) * term(3);
      else if (current === '(') { left = term(); expect(')'); }
      else if (localMath.has(current)) { expect('('); left = localMath.get(current)(term()); expect(')'); }
      else if (current === 'pi') left = Math.PI;
      else if (current === 'e') left = Math.E;
      else if (/^(?:\d+(?:\.\d+)?|\.\d+)$/u.test(current)) left = Number(current);
      else throw Error('Expected a number');
      left = checked(left);
      for (let op = tokens[index]; precedence.get(op) >= level; op = tokens[index]) {
        index++;
        const right = term(precedence.get(op) + (op === '^' ? 0 : 1));
        switch (op) {
          case '+': left += right; break;
          case '-': left -= right; break;
          case '*': left *= right; break;
          case '/': left /= right; break;
          case '%': left %= right; break;
          case '^':
            if (Math.abs(right) > 100) throw Error('Exponent out of range');
            left **= right;
            break;
        }
        left = checked(left);
      }
      return left;
    }
    const value = term();
    if (index !== tokens.length) throw Error('Unexpected token');
    return value;
  }

  function math(input) {
    const q = input.trim().replace(/[?=]+$/u, '').trim();
    const percent = q.match(/^(?:(?:please )?(?:calculate|what is|what's)\s+)?(\d+(?:\.\d+)?)\s*(?:%|percent)\s+of\s+\$?([\d,]+(?:\.\d+)?)$/iu);
    if (percent) {
      const value = Number(percent[1]) / 100 * Number(percent[2].replaceAll(',', ''));
      if (Number.isFinite(value) && Math.abs(value) <= 1e15) {
        return result(percent[1] + '% of ' + percent[2] + ' is ' + value.toLocaleString('en-US', { maximumSignificantDigits: 13 }) + '.');
      }
    }
    const expression = q.startsWith('=') ? q.slice(1).trim()
      : q.replace(/^(?:please\s+)?(?:calculate|compute|solve|evaluate|what(?:'s| is))\s+/iu, '');
    if (expression.length > 100 || !/[0-9]/u.test(expression)
      || !/^(?:[\d\s.+*/×÷%^()-]|sqrt|abs|floor|ceil|round|sin|cos|tan|log|pi|e)+$/iu.test(expression)) return null;
    try {
      const value = calculate(expression);
      return result(expression + ' = ' + value.toLocaleString('en-US', { maximumSignificantDigits: 13 }));
    } catch {
      return result('I couldn’t calculate that. Check the numbers and parentheses, or try “calculate 12% of 2500”.');
    }
  }

  function localize(input, query, response) {
    if (!regional.test(input)) return response;
    if (query.includes('forecast') && /forecast|weighted/.test(response.text)) {
      return { ...response, text: 'Haan. Har open deal ki value uske stage ke chance se multiply karke forecast nikalta hai.\n\n' + response.text };
    }
    if (/\bpipeline\b/.test(query) && /open opportunities|open pipeline/i.test(response.text)) {
      return { ...response, text: 'Haan, yeh raha pipeline ka haal.\n\n' + response.text };
    }
    return response;
  }

  return { adaptQuery, directory, clock, math, localize };
})();


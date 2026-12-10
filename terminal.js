(function tabisTerminal() {
  const panel = document.querySelector('#terminal');
  const output = panel.querySelector('.shell-output');
  const easter = panel.querySelector('.shell-easter');
  const skeleton = easter.querySelector('pre');
  const form = panel.querySelector('form');
  const input = form.querySelector('input');
  const prompt = form.querySelector('label');
  const folder = document.querySelector('#games-shortcut');
  const explorer = document.querySelector('#games-content');
  const gameGrid = explorer.querySelector('#game-grid');
  const filesPane = explorer.querySelector('.explorer-files');
  const folders = [...explorer.querySelectorAll('[data-game-folder]')];
  const viewButtons = [...explorer.querySelectorAll('[data-game-view]')];
  const pathLabel = explorer.querySelector('.explorer-path span');
  const status = explorer.querySelector('.explorer-status');
  const up = explorer.querySelector('.explorer-up');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const coarsePointer = matchMedia('(hover: none) and (pointer: coarse)');
  const games = [
    ['Prince of Persia','1989','https://princejs.com/','adventure','Prince of Persia Logo.png'],
    ['Dune II','1992','https://dune2js.com/','strategy'],
    ['DOOM','1993','https://silentspacemarine.com/','action','Doom logo.png'],
    ['Quake','1996','https://www.netquake.io/','action','Quake Q logo.png'],
    ['Diablo','1997','https://d07riv.github.io/diabloweb/','adventure','Diablo (Computerspiel) Logo.svg','Демо без файлов оригинала'],
    ['Quake II','1997','https://steamweb.online/play/quake2/?embed=1&lang=en','action','','Демоверсия SteamWeb'],
    ['Quake III Arena','1999','https://q3js.com/','action'],
    ['Red Alert 2','2000','https://chronodivide.com/','strategy','','Нужны файлы оригинала'],
    ['NZ: Portable','Фанатская игра','https://nzp.gay/','action'],
    ['Civilization','1991','https://civ.games/','strategy','Civ1 logo v1.svg'],
    ['Transport Tycoon Deluxe','1995','https://openttdonline.com/','strategy'],
    ['Civilization II','1996','https://civ.games/','strategy','Civ2 logo.svg'],
    ['Counter-Strike 1.6','2003','https://csjs.live/','action','Half-Life Counter-Strike.svg'],
    ['Half-Life 2','2004','https://hl2.slqnt.dev/','action','Half-Life 2 Logo.svg','Нужны файлы оригинала']
  ];
  const skullTop = [
    ".-\"\"\"\"\"\"\"\"-.",
    ".-'            '-.",
    ".'                  '.",
    "/                      \\",
    "/                        \\",
    "|   .-------.  .-------.   |",
    "|  /#########\\/#########\\  |",
    "|  \\#########/\\#########/  |",
    "\\   '-----' /\\ '-----'   /",
    "'._       /__\\       _.'",
    "\\__    ______    __/",
    "\\___||||||||___/"
  ];
  const jaw = ["/ |||||||| \\","\\__________/","'--------'"];
  const centered = line => line.padStart(line.length + Math.floor((35-line.length)/2));
  const jawClicks = [0,1,2,1,0,0,0,1,2,0,0,1,0,0,0,1,2,1,0,0];
  let jawTimer = 0;
  function showJaw(position) {
    const gap = Array(position).fill('|            |');
    skeleton.textContent = [...skullTop,...gap,...jaw].map(centered).join('\n') + '\n'.repeat(2-position) + ' ';
  }
  function stopLarp() {
    clearInterval(jawTimer);
    easter.hidden = true;
  }
  function showLarp() {
    easter.hidden = false;
    showJaw(0);
    if (reducedMotion.matches) return;
    let frame = 0;
    jawTimer = setInterval(() => {
      showJaw(jawClicks[++frame]);
      if (frame === jawClicks.length-1) clearInterval(jawTimer);
    },95);
  }
  function selectGame(link) {
    gameGrid.querySelector('.selected')?.classList.remove('selected');
    link.classList.add('selected');
    status.textContent = link.dataset.description;
  }
  function setGameFolder(key) {
    let count = 0;
    gameGrid.querySelector('.selected')?.classList.remove('selected');
    for (const link of gameGrid.children) {
      link.hidden = key !== 'all' && link.dataset.genre !== key;
      if (!link.hidden) count++;
    }
    const current = folders.find(button => button.dataset.gameFolder === key);
    for (const button of folders) {
      if (button === current) button.setAttribute('aria-current','true');
      else button.removeAttribute('aria-current');
    }
    const root = key === 'all';
    pathLabel.textContent = 'Рабочий стол / Games' + (root ? '' : ' / ' + current.textContent.trim());
    up.disabled = root;
    gameGrid.scrollTop = 0;
    status.textContent = 'Объектов: ' + count;
  }
  for (const button of folders) button.addEventListener('click',() => setGameFolder(button.dataset.gameFolder));
  up.addEventListener('click',() => setGameFolder('all'));
  for (const button of viewButtons) button.addEventListener('click',() => {
    filesPane.dataset.view = button.dataset.gameView;
    for (const choice of viewButtons) choice.setAttribute('aria-pressed',String(choice === button));
  });
  function openGame(event,link) {
    event.preventDefault();
    window.dispatchEvent(new CustomEvent('tabis:browser-open',{detail:link.href,cancelable:true}));
  }
  gameGrid.addEventListener('click',event => {
    const link = event.target.closest('.game-entry');
    if (!link) return;
    selectGame(link);
    if (event.detail === 0 || event.pointerType === 'touch' || coarsePointer.matches) openGame(event,link);
    else event.preventDefault();
  });
  gameGrid.addEventListener('dblclick',event => {
    const link = event.target.closest('.game-entry');
    if (link && !coarsePointer.matches) openGame(event,link);
  });
  gameGrid.addEventListener('auxclick',event => {
    const link = event.target.closest('.game-entry');
    if (link && event.button === 1) openGame(event,link);
  });
  function revealGames() {
    showLarp();
    if (!folder.hidden) return 'Папка Games уже на рабочем столе.';
    for (const [name,year,url,genre,logo,note] of games) {
      const link = document.createElement('a');
      link.className = 'game-entry';
      link.href = url;
      link.dataset.genre = genre;
      link.dataset.description = [name,year,note].filter(Boolean).join(' · ');
      link.title = link.dataset.description;
      const fallback = document.createElement('span');
      fallback.textContent = name.split(/[\s:-]+/).slice(0,3).map(word => word[0]).join('');
      fallback.setAttribute('aria-hidden','true');
      const icon = document.createElement('img');
      icon.alt = '';
      icon.loading = 'lazy';
      icon.referrerPolicy = 'no-referrer';
      const domain = new URL(url).hostname;
      const favicon = 'https://www.google.com/s2/favicons?sz=64&domain=' + encodeURIComponent(domain);
      icon.addEventListener('error', () => {
        if (icon.src !== favicon) icon.src = favicon;
        else icon.hidden = true;
      });
      icon.src = logo ? 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(logo) + '?width=240' : favicon;
      const nameLabel = document.createElement('span');
      nameLabel.textContent = name;
      const details = document.createElement('small');
      details.textContent = /^\d+$/.test(year) ? year : '';
      const mark = document.createElement('span');
      mark.className = 'game-mark';
      mark.append(fallback, icon);
      link.append(mark,nameLabel,details);
      gameGrid.append(link);
    }
    setGameFolder('all');
    folder.hidden = false;
    return 'На рабочем столе появилась папка Games.';
  }
  const home = '/home/guest';
  let cwd = home;
  let previous = cwd;
  const files = new Map([
    ['/',null],['/home',null],[home,null],['/tmp',null],[home+'/Tabis',null],
    [home+'/README.txt','Tabis Labs\nТерминал работает с виртуальными файлами. Изменения хранятся до перезагрузки страницы.\nВведите help для списка команд.'],
    [home+'/Tabis/models.txt','Tabis 1.1 Experimental\n0.8B и 4B · Qwen3.5 · GGUF\nhttps://huggingface.co/tabisai'],
    [home+'/Tabis/links.txt','https://tabisvpn.site/\nhttps://huggingface.co/tabisai\nhttps://t.me/tabisai']
  ]);
  const history = [];
  let cursor = 0;
  let draft = '';
  const path = value => {
    const raw = value === '~' || value.startsWith('~/') ? home + value.slice(1) : value.startsWith('/') ? value : cwd + '/' + value;
    const parts = [];
    for (const part of raw.split('/')) {
      if (part === '..') parts.pop();
      else if (part && part !== '.') parts.push(part);
    }
    return '/' + parts.join('/');
  };
  const parent = p => p.slice(0,p.lastIndexOf('/')) || '/';
  const base = p => p.slice(p.lastIndexOf('/')+1) || '/';
  function read(name) {
    const file = files.get(path(name));
    if (typeof file !== 'string') throw Error(name + ': файл не найден');
    return file;
  }
  function write(name,value) {
    const p = path(name);
    if (files.get(parent(p)) !== null) throw Error(name + ': каталог не найден');
    if (files.get(p) === null) throw Error(name + ': это каталог');
    files.set(p,value);
  }
  const opts = args => args.filter(x => /^-[^-]/.test(x) && x !== '-').join('');
  const operands = args => args.filter(x => !/^-[^-]/.test(x) || x === '-');
  const lines = input => input ? input.replace(/\n$/,'').split('\n') : [];
  const source = (args,stdin) => args.length ? args.map(arg => arg === '-' ? stdin : read(arg)).join('\n') : stdin;
  const shownCwd = () => cwd === home || cwd.startsWith(home+'/') ? '~' + cwd.slice(home.length) : cwd;
  const commands = {
    help: () => 'Файлы: ls pwd cd cat touch mkdir rmdir rm cp mv tree stat file find du\nТекст: echo printf grep head tail wc sort uniq cut tr tee basename dirname\nСистема: whoami hostname uname date uptime env printenv history clear exit man help\nПоддерживаются кавычки, конвейеры | и перенаправление > / >>.',
    man: ([name]) => ({ls:'ls [-a] [-l] [каталог]',grep:'grep [-i] [-v] текст [файл]',find:'find [каталог] [-name имя]',cp:'cp источник назначение',mv:'mv источник назначение',rm:'rm [-r] файл',cut:'cut -d разделитель -f номер [файл]',tr:'tr набор замена',printf:'printf формат [значения]',mkdir:'mkdir [-p] каталог',tree:'tree [каталог]',tee:'tee [-a] файл'})[name] || (name && Object.hasOwn(commands,name) ? name + ' · встроенная команда Tabis Shell' : 'Введите help.'),
    pwd: () => cwd,
    cd: ([name = home]) => {
      const p = name === '-' ? previous : path(name);
      if (files.get(p) !== null) throw Error(name + ': каталог не найден');
      [cwd,previous] = [p,cwd];
      return name === '-' ? cwd : '';
    },
    ls: args => operands(args).concat(operands(args).length ? [] : ['.']).map(name => {
      const p = path(name);
      if (!files.has(p)) throw Error(name + ': путь не найден');
      const flags = opts(args);
      const found = files.get(p) === null ? [...files.keys()].filter(f => f !== p && parent(f) === p) : [p];
      return found.filter(f => flags.includes('a') || !base(f).startsWith('.')).sort().map(f => {
        const directory = files.get(f) === null;
        return flags.includes('l') ? `${directory ? 'd' : '-'}  ${String(files.get(f)?.length ?? 0).padStart(6)}  ${base(f)}` : base(f) + (directory ? '/' : '');
      }).join(flags.includes('l') ? '\n' : '  ');
    }).join('\n'),
    cat: source,
    echo: args => args.filter((arg,i) => i || arg !== '-n').join(' '),
    printf: ([format = '',...args]) => format.replace(/\\n|\\t|%%|%s|%d/g, token => ({'\\n':'\n','\\t':'\t','%%':'%'})[token] ?? (token === '%d' ? String(Number(args.shift()) || 0) : args.shift() ?? '')),
    touch: args => { for (const arg of args) if (!files.has(path(arg))) write(arg,''); },
    mkdir: args => {
      for (const name of operands(args)) {
        const p = path(name);
        if (opts(args).includes('p')) {
          const missing = [];
          for (let at=p; !files.has(at); at=parent(at)) missing.unshift(at);
          for (const at of missing) {
            if (files.get(parent(at)) !== null) throw Error(name + ': родительский каталог не найден');
            files.set(at,null);
          }
          if (files.get(p) !== null) throw Error(name + ': путь занят файлом');
        } else {
          if (files.has(p) || files.get(parent(p)) !== null) throw Error(name + ': проверьте путь');
          files.set(p,null);
        }
      }
    },
    rmdir: args => {
      for (const arg of args) {
        const p = path(arg);
        if (p === '/' || cwd === p || files.get(p) !== null || [...files.keys()].some(f => f.startsWith(p+'/'))) throw Error(arg + ': каталог занят или не пуст');
        files.delete(p);
      }
    },
    rm: args => {
      for (const arg of operands(args)) {
        const p = path(arg);
        if (p === '/' || cwd === p || cwd.startsWith(p+'/')) throw Error(arg + ': текущий каталог или его родитель');
        if (files.get(p) === null && !opts(args).includes('r')) throw Error(arg + ': для каталога используйте -r');
        if (!files.has(p) && !opts(args).includes('f')) throw Error(arg + ': путь не найден');
        for (const f of files.keys()) if (f === p || f.startsWith(p+'/')) files.delete(f);
      }
    },
    cp: ([from,to]) => {
      if (!to) throw Error('cp: укажите источник и назначение');
      const dest = path(to);
      write(files.get(dest) === null ? dest + '/' + base(path(from)) : dest,read(from));
    },
    mv: ([from,to]) => {
      if (!to) throw Error('mv: укажите источник и назначение');
      const dest = path(to);
      const target = files.get(dest) === null ? dest + '/' + base(path(from)) : dest;
      if (path(from) !== target) { write(target,read(from)); files.delete(path(from)); }
    },
    tree: ([name = '.']) => {
      const p = path(name);
      if (files.get(p) !== null) throw Error(name + ': каталог не найден');
      function branch(root, depth) {
        return [...files.keys()].filter(f => f !== root && parent(f) === root).sort().flatMap(f => [
          '  '.repeat(depth)+'└─ '+base(f)+(files.get(f) === null ? '/' : ''),
          ...(files.get(f) === null ? branch(f,depth+1) : [])
        ]);
      }
      return [p,...branch(p,0)].join('\n');
    },
    stat: ([name = '.']) => {
      const p = path(name);
      if (!files.has(p)) throw Error(name + ': путь не найден');
      return p+' · '+(files.get(p) === null ? 'каталог' : new TextEncoder().encode(files.get(p)).length+' байт');
    },
    file: args => args.map(arg => commands.stat([arg])).join('\n'),
    find: ([name = '.',flag,pattern]) => {
      const p = path(name);
      if (!files.has(p)) throw Error(name + ': путь не найден');
      const match = flag === '-name' && pattern ? new RegExp('^'+pattern.split('*').map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('.*')+'$') : null;
      return [...files.keys()].filter(f => (f === p || f.startsWith(p === '/' ? '/' : p+'/')) && (!match || match.test(base(f)))).sort().join('\n');
    },
    du: ([name = '.']) => {
      const p = path(name);
      const size = [...files.entries()].filter(([f]) => f === p || f.startsWith(p === '/' ? '/' : p+'/')).reduce((n,[,value])=>n+new TextEncoder().encode(value ?? '').length,0);
      return size + '\t' + name;
    },
    grep: (args,stdin) => {
      const [needle,...rest] = operands(args);
      if (needle === undefined) throw Error('grep: укажите текст');
      const flags = opts(args);
      const query = flags.includes('i') ? needle.toLowerCase() : needle;
      return lines(source(rest,stdin)).filter(line => {
        const value = flags.includes('i') ? line.toLowerCase() : line;
        return value.includes(query) !== flags.includes('v');
      }).join('\n');
    },
    head: (args,stdin) => sliceText(args,stdin,false),
    tail: (args,stdin) => sliceText(args,stdin,true),
    wc: (args,stdin) => {
      const text = source(operands(args),stdin);
      const flags = opts(args);
      return [!flags || flags.includes('l') ? lines(text).length : null,!flags || flags.includes('w') ? text.trim().split(/\s+/).filter(Boolean).length : null,!flags || flags.includes('c') ? new TextEncoder().encode(text).length : null].filter(x=>x!==null).join(' ');
    },
    sort: (args,stdin) => {
      const rows = lines(source(operands(args),stdin)).sort();
      if (opts(args).includes('r')) rows.reverse();
      return (opts(args).includes('u') ? [...new Set(rows)] : rows).join('\n');
    },
    uniq: (args,stdin) => lines(source(operands(args),stdin)).filter((row,i,all) => !i || row !== all[i-1]).join('\n'),
    cut: (args,stdin) => {
      const copy = [...args];
      function option(flag,fallback) {const i=copy.indexOf(flag);return i < 0 ? fallback : copy.splice(i,2)[1] ?? fallback;}
      const delimiter=option('-d','\t');
      const field=Number(option('-f','1'));
      return lines(source(copy,stdin)).map(row=>row.split(delimiter)[field-1] ?? '').join('\n');
    },
    tr: ([from='',to=''],stdin) => Array.from(stdin,char => {
      const i=from.indexOf(char);
      return i<0 ? char : to[i] ?? to.at(-1) ?? '';
    }).join(''),
    tee: (args,stdin) => {for (const name of operands(args)) write(name,(opts(args).includes('a') ? files.get(path(name)) ?? '' : '')+stdin);return stdin;},
    basename: ([name='.']) => base(path(name)),
    dirname: ([name='.']) => parent(path(name)),
    whoami: () => 'guest',
    hostname: () => 'tabis',
    uname: () => 'Tabis Shell · Browser',
    date: () => new Date().toLocaleString('ru-RU'),
    uptime: () => Math.floor(performance.now()/1000) + ' сек. с открытия страницы',
    env: () => 'USER=guest\nHOME='+home+'\nSHELL=tabis-shell\nPWD='+cwd,
    printenv: ([name]) => name ? commands.env().split('\n').find(line=>line.startsWith(name+'='))?.slice(name.length+1) ?? '' : commands.env(),
    history: () => history.map((row,i)=>(i+1)+'  '+row).join('\n'),
    clear: () => {stopLarp(); output.textContent='';},
    exit: () => panel.querySelector('.controls button:last-child').click()
  };
  function sliceText(args,stdin,tail) {
    const copy = [...args];
    const index = copy.indexOf('-n');
    const count = index < 0 ? 10 : Number(copy.splice(index,2)[1]);
    if (!Number.isInteger(count) || count < 0) throw Error('укажите неотрицательное количество строк');
    const rows = lines(source(copy,stdin));
    return (tail ? rows.slice(Math.max(0,rows.length-count)) : rows.slice(0,count)).join('\n');
  }
  function tokenize(line) {
    const tokens = [];
    let quote = '', value = '', started = false;
    const flush = () => { if (started) tokens.push({value}); value=''; started=false; };
    for (let i=0;i<line.length;i++) {
      const ch=line[i];
      if (ch === '\\' && quote !== "'" && i+1<line.length) {value+=line[++i];started=true;}
      else if (quote) {if (ch === quote) quote=''; else value+=ch;}
      else if (ch === '"' || ch === "'") {quote=ch;started=true;}
      else if (/\s/.test(ch)) flush();
      else if ('|>'.includes(ch)) {
        flush();
        const op=ch === '>' && line[i+1] === '>' ? ch+line[++i] : ch;
        tokens.push({op});
      } else {value+=ch;started=true;}
    }
    if (quote) throw Error('незакрытая кавычка');
    flush();
    return tokens;
  }
  function execute(line) {
    const tokens=tokenize(line);
    if (tokens.length === 1 && tokens[0].value === 'games') return revealGames();
    let stdin='', args=[];
    function invoke() {
      const [name,...rest]=args;
      if (!name) throw Error('ожидалась команда');
      if (!Object.hasOwn(commands,name)) throw Error(name+': команда не найдена');
      return commands[name](rest,stdin) ?? '';
    }
    for (let i=0;i<tokens.length;i++) {
      const token=tokens[i];
      if (token.op === '|') {stdin=invoke();args=[];}
      else if (token.op) {
        const file=tokens[++i]?.value;
        if (!file || i !== tokens.length-1) throw Error('укажите файл после '+token.op);
        const result=invoke();
        write(file,(token.op === '>>' ? files.get(path(file)) ?? '' : '')+(result ? result+'\n' : ''));
        return '';
      } else args.push(token.value);
    }
    return invoke();
  }
  function print(text) {
    output.textContent=(output.textContent+text+'\n').slice(-65000);
    output.parentElement.scrollTop=output.parentElement.scrollHeight;
  }
  function updatePrompt() {prompt.textContent='guest@tabis:'+shownCwd()+'$';}
  form.addEventListener('submit',event => {
    event.preventDefault();
    const line=input.value.trim();
    input.value='';
    if (!line) return;
    stopLarp();
    history.push(line);
    cursor=history.length;
    draft='';
    print(prompt.textContent+' '+line);
    try {
      const result=execute(line);
      if (result) print(result);
    } catch (error) {print('tabis: '+error.message);}
    updatePrompt();
    if (!panel.hidden) input.focus({preventScroll:true});
  });
  input.addEventListener('keydown',event => {
    if (event.ctrlKey && event.key.toLowerCase() === 'l') {event.preventDefault();commands.clear();return;}
    if (event.key === 'Tab' && /^[a-z]+$/i.test(input.value)) {
      const matches=Object.keys(commands).filter(name=>name.startsWith(input.value));
      if (matches.length===1) {event.preventDefault();input.value=matches[0]+' ';}
      return;
    }
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    if (cursor === history.length) draft=input.value;
    cursor=Math.max(0,Math.min(history.length,cursor+(event.key==='ArrowUp'?-1:1)));
    input.value=cursor===history.length ? draft : history[cursor];
  });
  updatePrompt();
})();

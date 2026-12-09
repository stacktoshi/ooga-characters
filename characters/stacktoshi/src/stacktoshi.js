(() => {
  "use strict";
  const BL = window.BL;
  const { makeVox } = BL.models;
  const H = BL.heroBody, { geometry, merge } = BL.models;
  const wool = "#817b74", mint = "#c2d8cf";
  // Flat ribbon following a feature on the front of the face.
  const stroke = (g, points, width, color) => {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const dx = b[0] - a[0], dy = b[1] - a[1], r = width / (2 * (Math.hypot(dx, dy) || 1));
      const edge = (p, side) => [p[0] - side * dy * r, p[1] + side * dx * r, p[2]];
      H.poly(g, [edge(a, -1), edge(b, -1), edge(b, 1), edge(a, 1)], color, H.FRONT);
    }
  };
  const face = (shut) => {
    const g = geometry(), skin = "#d9ab86";
    H.loft(g, [[0,1.45,1.7,.72,0,.40],[.65,2.16,2.33,.78,0,.32],
      [1.8,2.66,2.67,.85,0,.15],[3.2,3,2.84,.86],[5.7,3.03,2.84,.85],
      [6.8,2.8,2.57,.88],[7.5,1.8,1.88,.8]], skin);
    for (const side of [-1,1]) {
      H.loft(g, [[2.5,.26,.51,.15,side*2.99],[3.05,.47,.68,.22,side*3.03],
        [4.45,.42,.68,.21,side*3.01],[4.72,.24,.47,.16,side*2.96]], skin);
      const line = (pairs, w, col, z) => stroke(g, pairs.map(([x,y]) => [x*side,y,z]), w, col);
      const cx = side*1.37;
      const lid = (outline, z, depth, tone) => H.slab(g,
        outline.map(([x,y]) => [side*x,y,z]), H.FRONT, depth, .97, tone);
      if (!shut) {
        lid([[.59,4.10],[.99,4.42],[1.57,4.46],[2.13,4.13],
          [1.83,3.85],[1.33,3.76],[.89,3.85]],2.86,.04,"#e8daca");
        H.slab(g,H.rect(cx-.23,cx+.23,3.82,4.42,2.92,.07),H.FRONT,.035,1,"#483a31");
      }
      const edge = shut ? [[.60,3.99],[1.06,3.91],[1.58,3.88],[2.12,3.99]]
        : [[.60,4.10],[1.06,4.36],[1.58,4.39],[2.12,4.10]];
      lid([...edge,[2.06,4.39],[1.65,4.61],[1.13,4.62],[.77,4.40]],2.97,.075,"#e6bd9c");
      line(edge,.065,"#886b59",3.055);
      line([[.74,4.40],[1.16,4.62],[1.63,4.61],[2.06,4.39]],.055,"#bd967d",3.02);
      line([[.75,3.79],[1.26,3.66],[1.72,3.69],[2.09,3.82]],.11,"#c39779",2.91);
      const brow = [[.48,4.67],[.67,4.96],[.88,4.98],[.85,5.07],[1.15,5.05],
        [1.43,5.16],[1.72,5.11],[1.94,5.08],[2.24,4.89],[2.32,4.72],
        [1.84,4.84],[1.53,4.86],[1.15,4.80],[.73,4.65]];
      const arch = x => .14 + .28*Math.max(0,1-((x-1.40)/.94)**2);
      H.slab(g,brow.map(([x,y])=>[x*side,y+arch(x),2.86]),H.FRONT,.075,.97,"#584f49");
      for (const [x,y] of [[.72,4.76],[1.12,4.89],[1.48,4.94],[1.77,4.94]]) {
        line([[x,y+arch(x)],[x+.20,y+.13+arch(x+.20)]],.055,"#978c80",2.95);
      }
      line([[.77,3.52],[1.38,3.39],[1.9,3.48]],.085,"#ba9074",2.89);
      line([[.66,2.38],[1.04,2.08],[1.25,1.67]],.09,"#bb9176",2.83);
      // Thin open glasses leave the eye visible, with the temples folding back over the ears.
      line([[.32,3.85],[.72,4.00],[2.17,4.00],[2.63,3.80],[2.54,3.17],
        [2.19,2.81],[.93,2.75],[.50,3.01],[.32,3.85]],.12,"#716961",3.32);
      H.both(g,[[side*2.57,3.78,3.33],[side*3.16,4.2,2.06],[side*3.16,4.33,2.06],[side*2.57,3.91,3.33]],"#857b71");
      H.both(g,[[side*3.16,4.20,2.06],[side*3.23,4.12,.18],[side*3.23,4.26,.18],[side*3.16,4.33,2.06]],"#716961");
    }
    H.noseBlock(g,H.rect(-.53,.53,2.46,4.3,2.83,.22),H.FRONT,.83,"#d8a27d","#c39777");
    stroke(g,[[-.36,3.82,3.34],[0,3.96,3.56],[.36,3.82,3.34]],.12,"#8b8275");
    // Follow the actual sloping jaw plane. The outer lip edges sink into the
    // skin; only the middle rolls forward around the narrow opening.
    const jaw = y => 2.65 + (y-.65)*(.17/1.15);
    const mouth = [[-.80,1.43,1.43,1.43,1.43],[-.51,1.60,1.51,1.46,1.30],
      [-.22,1.74,1.57,1.45,1.21],[.02,1.69,1.59,1.44,1.18],
      [.22,1.73,1.58,1.44,1.21],[.48,1.61,1.52,1.45,1.28],[.77,1.41,1.41,1.41,1.41]];
    let previous = null;
    for (const [x,top,upper,lower,bottom] of mouth) {
      const fullness = Math.max(0,1-(x/.77)**2);
      const at = (y,d) => [x,y,jaw(y)+d];
      const row = [at(top,-.012),at((top+upper)/2,.075*fullness),at(upper,.05*fullness),
        at(lower,.04*fullness),at((lower+bottom)/2,.09*fullness),at(bottom,-.012)];
      const colors = ["#b28470","#a57765","#584038","#bd8e79","#b98b75"];
      if (previous) for (let j=0;j<colors.length;j++)
        H.poly(g,[previous[j],row[j],row[j+1],previous[j+1]],colors[j],H.FRONT);
      previous = row;
    }
    // Three creases follow the arch over each brow and dip above the nose.
    for (const [base,span,width] of [[5.58,2.43,.073],[5.86,2.38,.068],[6.14,2.27,.060]]) {
      const crease = [];
      for (let i=-12;i<=12;i++) {
        const x = span*i/12;
        const y = base + .20*Math.sin(Math.PI*Math.abs(x)/span)**2 + .028*x;
        const z = 2.84 - .27*Math.max(0,y-5.7)/1.1
          - Math.max(0,Math.abs(x)-(2.18-.23*Math.max(0,y-5.7)/1.1));
        crease.push([x,y,z+.018]);
      }
      stroke(g,crease,width,"#b48a70");
    }
    addHair(g);
    return g;
  };
  // Sweep from the part across the forehead. The sides bow out above the
  // ears and curl back in, with a longer pointed lock in front of each ear.
  const addHair = (g) => {
    const tau = Math.PI * 2;
    const point = (angle, t, lift = 0) => {
      const sin = Math.sin(angle), cos = Math.cos(angle);
      const temple = Math.exp(-((Math.abs(angle) - 1.18) ** 2) / .08);
      const rim = 4.06 + 2.38 * cos + .49 * Math.cos(2 * angle - .7)
        + .40 * Math.sin(3 * angle + .6) - 1.78 * temple
        + (2.85*sin+.36)*Math.max(0,cos)**1.4;
      const bend = angle - .35 * Math.sin(t * Math.PI) + .11 * Math.sin(tau * t + angle) * t;
      const fullness = Math.sin(Math.min(1, t / .81) * Math.PI / 2);
      const wave = .17 * Math.sin(5 * angle + 3 * t) + .10 * Math.cos(8 * angle - 4 * t);
      const square = (n) => Math.sign(n) * Math.abs(n) ** .60;
      const height = 8.31 - 1.45*t*t + (rim-6.86) * Math.max(0,(t-.54)/.46);
      const w = 3.53 + .42*sin*sin*Math.sin(Math.PI*t) + wave - .26*t**7;
      return [1.23*(1-t)**2 + (w+lift)*square(Math.sin(bend))*fullness,
        height + .30*Math.sin(2*angle-.5)*fullness + wave*fullness + lift*(1-t),
        .83*(1-t)**2 + (3.28 + wave*.45 + lift)*square(Math.cos(bend))*fullness];
    };
    const tones = ["#484441","#57524e","#524d49","#625c56","#514b47"];
    const layers = [0,.25,.48,.66,.83,1];
    for (let i = 0; i < 44; i++) {
      const a = i*tau/44-Math.PI, b = (i+1)*tau/44-Math.PI;
      for (let j = 1; j < layers.length; j++) {
        const top = layers[j-1], end = layers[j];
        H.poly(g,[point(a,top),point(b,top),point(b,end),point(a,end)],
          tones[(i+Math.floor(i/6))%tones.length],[Math.sin(a),1-end,Math.cos(a)]);
      }
    }
    // Overlapping locks have individual ridges, narrower silver strands,
    // and staggered tips which break up the outline at both temples.
    const lock = (a, start, end, width, shade, highlight, sweep) => {
      let prev = null;
      for (const t of [0,.17,.4,.64,.83,1]) {
        const y = start + (end-start)*t;
        const mid = a + sweep*Math.sin(Math.PI*t) + .065*Math.sin(t*tau+a);
        const r = width*(.045+.955*Math.sin(Math.PI*t)**.68);
        const row = [point(mid-r,y,.06),point(mid-r*.19,y,.16+.11*Math.sin(t*Math.PI)),point(mid+r,y,.065)];
        if (prev) for(let j=0;j<2;j++) H.both(g,[prev[j],prev[j+1],row[j+1],row[j]],j ? shade : highlight);
        prev = row;
      }
    };
    for (let i=0;i<26;i++) {
      const a = i*tau/26-Math.PI;
      const silver = Math.abs(a) < 1.75 && (i%3===0 || Math.abs(Math.abs(a)-1.16)<.32);
      lock(a,.11+.035*(i%4),.96+.042*(i%3),.13+.035*(i%3),
        silver?"#928e87":tones[i%5],silver?"#c4c1bb":"#766f68",.19*Math.sin(a-.7));
    }
    // The streaks split and taper as they pass the rims of the glasses.
    for (const side of [-1,1]) {
      const path = [[2.04,6.94,2.94],[2.58,6.62,2.82],[2.95,6.03,2.65],
        [3.18,5.32,2.37],[3.22,4.70,2.19],[3.12,4.12,2.09],[3.09,3.66,1.94]];
      const widths = [.03,.14,.17,.15,.12,.08,.012];
      let last = null;
      for (let i=0;i<path.length;i++) {
        const [x,y,z] = path[i], w = widths[i];
        const row = [[(x-w)*side,y,z+w],[(x+.04)*side,y+.02,z+.10],[(x+w)*side,y,z-w]];
        if (last) for(let j=0;j<2;j++) H.both(g,[last[j],last[j+1],row[j+1],row[j]],j?"#8f908f":"#bfc1be");
        last = row;
      }
    }
    // A few lifted ends interrupt the part at the crown.
    for (const [x,low,high] of [[.4,8.24,8.78],[.85,8.28,8.65],[1.27,8.2,8.58]]) {
      H.both(g,[[x-.58,low,1.07],[x+.13,low-.18,1.28],[x+.22,high-.20,.90],[x+.12,high,.64]],"#726c66");
    }
  };
  const upperSleeve = (body, u) => {
    const y = body.elbow.y/u, z = body.elbow.z/u;
    const g = geometry();
    // One continuous run of wool from the sleeve head to the elbow hinge.
    H.loft(g, [[-.45,1.14,1.17,.62],[-.88,1.59,1.60,.82],
      [-1.62,1.72,1.72,.85], [y*.83,1.48,1.54,.77,0,z*.71],
      [y,1.34,1.40,.69,0,z],[y-.46,1.18,1.26,.64,0,z]], wool);
    return H.scaled(g,u);
  };
  const tailored = () => {
    const g=geometry(), T=H.trunk(false), hem=T.low-.95;
    // Straight lower panels bridge the hollow at the waist; the shoulder rolls back to the neck.
    const levels=[hem,T.low+1.5,4.8,6.8,7.85,T.top,9.05];
    const rings=levels.map((y,i)=>{
      const [w,d,b,cz]=T.ring(y);
      return [y,Math.max(w+.15,i<4?4.12:0),Math.max(d+.16,i<4?2.76:0),b+.12,0,cz];
    });
    H.loft(g,rings,wool);
    const zAt=y=>{
      const i=Math.max(1,rings.findIndex(r=>r[0]>=y)), a=rings[i-1], b=rings[i];
      return a[2]+a[5]+(b[2]+b[5]-a[2]-a[5])*(y-a[0])/(b[0]-a[0]);
    };
    const panel=(xy,col,lift)=>H.poly(g,xy.map(([x,y])=>[x,y,zAt(y)+lift]),col,H.FRONT);
    const shirtWidth=[1.02,1.0,1.10,1.39,1.54,1.51,1.32];
    for(let i=1;i<levels.length;i++){
      const a=shirtWidth[i-1],b=shirtWidth[i],y=levels[i-1],h=levels[i];
      panel([[-a,y],[a,y],[b,h],[-b,h]],y<.9?"#34404b":mint,.05);
    }
    for(const s of [-1,1]){
      const sidePanel=(xy,col,lift)=>panel(xy.map(([x,y])=>[s*x,y]),col,lift);
      sidePanel([[1.04,4.75],[2.65,7.02],[2.17,7.26],[2.58,7.54],[1.54,8.65]],"#99918a",.18);
      sidePanel([[.05,8.42],[.76,7.76],[1.18,8.5],[.83,8.91]],"#deebe1",.22);
      sidePanel([[1.74,1.42],[3.13,1.59],[3.13,1.77],[1.74,1.6]],"#605b57",.11);
    }
    for(const y of [3.3,4.8,6.25,7.55]) panel([[-.08,y],[.08,y],[.08,y+.16],[-.08,y+.16]],"#879b93",.12);
    return g;
  };
  BL.characters.add({
    handle: "stacktoshi",
    github: "stacktoshi",
    joined: 1789940000,
    lastCommit: 1792629820,
    look: {
      bald: true, hairless: true, cleanShaven: true, noBrow: true, noPupils: true,
      noFlaps: true, face: "none", height: 1.08, skin: "#d9a878", hair: "#8d939a", fur: "#a97f52",
      portrait: { min: [-2, -2, -3], max: [8, 10, 8] }
    },
    voice: {
      poke: "Patience. The stack builds itself.",
      idle: [
        "One stone at a time.",
        "The stack only goes up.",
        "Every course needs a calm hand.",
        "Twenty one million stones, one cairn.",
        "The next block is already mined.",
        "Balance is a decision."
      ]
    },
    dress: {
      torso(k, v) {
        const suit = k.color("#817b74"), suitDk = k.color("#726e69"), lapel = k.color("#8a7e72");
        const shirt = k.color("#c2d8cf"), shirtDk = k.color("#c9d9c0");
        const button = k.color("#1e2126"), pin = k.color("#f7931a");
        const cloth = k.jit(suit, suitDk, 0.12);
        v.fill(0, 8, 0, 7, 0, 5, cloth);
        v.fill(3, 5, 6, 7, 5, 5, k.jit(shirt, shirtDk, 0.2));
        v.fill(4, 4, 4, 5, 5, 5, shirt);
        v.fill(2, 2, 6, 7, 5, 5, lapel);
        v.fill(6, 6, 6, 7, 5, 5, lapel);
        v.set(3, 5, 5, lapel); v.set(5, 5, 5, lapel);
        v.set(3, 4, 5, lapel); v.set(5, 4, 5, lapel);
        v.fill(3, 5, 3, 3, 5, 5, cloth);
        v.set(4, 3, 5, button);
        v.set(4, 2, 5, button);
        v.set(6, 6, 5, pin);
        k.loin = [suit, suitDk];
      },
      gear(k) {
        const suit = k.color("#817b74"), suitDk = k.color("#726e69"), shirt = k.color("#c2d8cf");
        const trouser = k.color("#2c3a52"), trouserDk = k.color("#233043"), shoe = k.color("#17191c");
        const sleeve = makeVox();
        sleeve.fill(0, 2, 3, 7, 0, 2, (x, y) => y === 7 ? suitDk : suit);
        sleeve.fill(-1, 3, 8, 10, -1, 3, suit);
        sleeve.fill(0, 2, 2, 2, 0, 2, shirt);
        sleeve.fill(-1, 3, 0, 1, -1, 3, k.skinJ);
        const sleeveGeo = k.vg(sleeve, { x: -1.5 * k.u, y: -11 * k.u, z: -1.5 * k.u });
        k.parts.armR.geometry = k.parts.armL.geometry = sleeveGeo;
        const leg = (side) => {
          const v = makeVox();
          v.fill(0, 3, 2, 4, 0, 3, (x, y) => y === 2 ? trouserDk : trouser);
          v.fill(0, 3, 0, 1, 0, 5, shoe);
          v.set(side < 0 ? 3 : 0, 0, 6, shoe);
          v.set(side < 0 ? 1 : 2, 0, 6, shoe);
          return v;
        };
        k.parts.legR.geometry = k.vg(leg(-1), { x: -2 * k.u, y: -5 * k.u, z: -2.5 * k.u });
        k.parts.legL.geometry = k.vg(leg(1), { x: -2 * k.u, y: -5 * k.u, z: -2.5 * k.u });
      },
      club: () => ({ default: geometry(), rest: { x: .95, z: .05 } }),
      model(k, wear) {
        const body = wear();
        body.torso = merge(body.torso, H.scaled(tailored(), k.u));
        body.arm = body.armL = upperSleeve(body, k.u);
        body.headOpen = H.scaled(face(false), k.u);
        body.headClosed = H.scaled(face(true), k.u);
        return body;
      }
    }
  });
})();

/* ================= Hero rig definitions =================
   To add a hero: copy an entry, change body proportions, pick an attack style (sweep | cast | cast2 | throw | slam),
   and choose skin parts: legs / feet (boot | fur | claw) / skirt panels / torso / shoulders (pauldron | fur | leaf | none)
   / head (hair short | long | braid | topknot | bald, beard, ears elf | troll, nose troll, tusks) / weapon (sword | axe | spear) / offhand (kite).
   Then set rig:'<id>' on the hero in HEROES and run the review sheets: rigsheet=review1..3&rig=<id>. */
RIG.add('aldric',{
 body:{},
 skin:{pal:{armor:'#5d6c82',armorHi:'#a9b8cc',armorDk:'#343c4c',mail:'#4a5262',cloth:'#2d4c8a',clothDk:'#1d3260',trim:'#c99b50',trimDk:'#8a6430',leather:'#5e3d24',leatherDk:'#3c2716',skin:'#c98d6a',skinDk:'#9a6248',hair:'#3a281c'},
  legs:{kneeRim:'trim'},feet:'boot',skirt:[{n:2,w:17,len:22,col:'cloth',trim:'trim'}],torso:{emblem:'tower',back:true},gorgetRim:'trim',
  shoulders:'pauldron',head:{hair:'short',beard:'short'},weapon:'sword',offhand:'kite',shieldEmblem:'tower'}});

RIG.add('solenne',{
 body:{hipW:6.8,stance:6.6,shW:13,torso:[13.5,11.5,8,.7],belt:[11.5,3.4,7.6],UA:14.5,FA:13,stride:1.05},
 skin:{bulk:.92,pal:{armor:'#9aa3b0',armorHi:'#e4e8ee',armorDk:'#6a7380',mail:'#7a828e',cloth:'#8a2230',clothDk:'#5a1420',trim:'#d8b060',trimDk:'#9a7030',leather:'#6a3a24',leatherDk:'#40220f',skin:'#e8b898',skinDk:'#c08868',hair:'#b0532a',blade:'#f2f0e2',shield:'#8a2230',trail:'#fff0c0'},
  legs:{kneeRim:'trim'},feet:'boot',skirt:[{n:2,w:14,len:27,col:'cloth',trim:'trim',emblem:'sun'}],torso:{emblem:'sun'},gorgetRim:'trim',pR:.85,
  shoulders:'pauldron',head:{hair:'long',female:true,ears:'elf',r:7,len:24},weapon:'sword',offhand:'kite',shieldEmblem:'sun'}});

RIG.add('corvin',{
 body:{shW:16,torso:[17,12.5,9.5,.78],belt:[14,3.8,9],atk:'cast2',carryR:[.15,.22,.05,.4],carryL:[.15,.22,.05,.4],swingL:1},
 skin:{bulk:1.06,pal:{armor:'#2e3a5c',armorHi:'#6a80b8',armorDk:'#1e2438',mail:'#3a4258',cloth:'#24407a',clothDk:'#162a52',trim:'#b08a4a',trimDk:'#7a5a2a',leather:'#4a3020',leatherDk:'#2a1a0e',skin:'#c99070',skinDk:'#9a6248',hair:'#2a1a12',glow:'#5ac8ff'},
  legs:{kneeRim:'trim'},feet:'boot',skirt:[{n:2,w:15,len:24,col:'cloth',trim:'trim'}],torso:{emblem:'gem'},gorgetRim:'trim',pR:1.1,
  shoulders:'pauldron',head:{hair:'short',beard:'short'}}});

RIG.add('sylra',{
 body:{L1:23.5,L2:22.5,hipW:6.2,stance:6,shW:11.5,torso:[11.5,11.5,7.2,.72],belt:[10.5,3.2,7],UA:15,FA:14,atk:'cast',carryR:[.15,.2,.05,.45],carryL:[.15,.2,.05,.45],swingL:1,stride:1.05,bob:.85},
 skin:{pal:{armor:'#3e4a2c',armorHi:'#6a7a44',armorDk:'#2a3220',mail:'#4a4030',cloth:'#4a5a34',clothDk:'#2e3a22',trim:'#a8b060',trimDk:'#6a7030',leather:'#4a3a26',leatherDk:'#2e2416',skin:'#8c99ab',skinDk:'#66728a',hair:'#9fc0bc',leaf:'#6a8a3a',glow:'#9be07a',boot:'#2e2416'},
  legs:{knee:false,tw:4.6,kw:4,sw:4,aw:3.2,thigh:'armorDk',shin:'leatherDk'},feet:'boot',
  skirt:[{n:8,len:30,w:9.5,jag:1.4,col:'cloth',col2:'clothDk',rx:11,rz:7.5,follow:.8,taper:1.1,dz:4}],
  torso:{col:'armor',emblem:'leaf',bands:false},gorgetC:'armorDk',shoulders:'leaf',
  arms:{upper:'armorDk',fore:'armor',elbow:false,hand:'skin',handR:3.2,uw:3.8,ew:3.4,fw:3.6,hw:3},
  head:{hair:'braid',ears:'elf',female:true,r:6.8,len:26,eyes:'#cfe8ff'}}});

RIG.add('gorrak',{
 body:{L1:20,L2:19,hipW:9.5,stance:9.5,shW:18,torso:[17,12.5,10,.8],belt:[15,4,9.5],UA:16,FA:15.5,neck:6.5,hunch:.1,stride:.92,bob:1.3,atk:'throw',
  carryR:[.3,.25,.08,.6],carryL:[.25,.32,.1,.5],swingL:.9,wCarry:2.3},
 skin:{bulk:1.12,pal:{skin:'#6f8a46',skinDk:'#4e6630',armor:'#5a3e28',armorHi:'#8a6a48',armorDk:'#3a2818',mail:'#4a3424',cloth:'#7a3326',clothDk:'#4e2016',trim:'#b89058',trimDk:'#7a5a30',leather:'#5a3a22',leatherDk:'#3a2414',hair:'#1a1410',fur:'#6a5240',boot:'#3a2a1c',blade:'#a8b0b8'},
  legs:{knee:false,thigh:'armorDk',shin:'fur',tw:6.5,kw:5.8,sw:6,aw:5},feet:'fur',underC:'leatherDk',beltC:'leather',
  skirt:[{n:10,len:18,w:6.5,jag:1,col:'cloth',col2:'leather',rx:15,rz:10.5,dz:5}],
  torso:{col:'skin',pecs:true,strap:true,bands:false,buckle:'skull',beltC:'leatherDk'},gorget:false,shoulders:'fur',spike:true,
  arms:{upper:'skin',fore:'leather',elbow:false,hand:'skin',handR:4.6,uw:6.2,ew:5.4,fw:5.6,hw:4.6},
  head:{r:7.8,hair:'topknot',beard:'full',tusks:true,wide:1,brow:true,eyes:'#e0c040'},weapon:'axe'}});

RIG.add('brakka',{
 body:{L1:25,L2:24,hipW:6.6,stance:7,shW:13.5,torso:[12.5,12,8,.7],belt:[11,3.4,7.5],UA:19,FA:18,neck:7,hunch:.26,stride:1.1,bob:1.2,atk:'slam',
  carryR:[.2,.2,.05,.5],carryL:[.2,.25,.05,.45],swingL:1,wCarry:2.95,weaponLen:40,heel:[-3,-4],toe:[8.5,-4]},
 skin:{pal:{skin:'#7e8c6c',skinDk:'#5a664c',hair:'#1e2230',armor:'#5a4a36',armorHi:'#8a7a5a',armorDk:'#3e3226',mail:'#5a4a36',cloth:'#6a5038',clothDk:'#4a3826',leather:'#5a3e26',leatherDk:'#3a2816',trim:'#c8b890',trimDk:'#8a7a50',blade:'#b8bcc0',shaft:'#6a4a2c',feather:'#7a4aa0'},
  legs:{thigh:'skin',shin:'skin',knee:false,tw:4.4,kw:3.6,sw:3.6,aw:2.8},feet:'claw',underC:'leatherDk',beltC:'leather',
  skirt:[{n:6,len:17,w:7.5,jag:1.2,col:'cloth',col2:'leather',rx:11,rz:7.5,dz:5}],
  torso:{col:'skin',pecs:true,strap:true,bands:false,buckle:'skull',beltC:'leather'},gorget:false,shoulders:'none',
  arms:{upper:'skin',fore:'skin',elbow:false,hand:'skin',handR:3.8,uw:3.6,ew:3.2,fw:3.4,hw:3.2},
  head:{r:6.6,hair:'topknot',ears:'troll',nose:'troll',tusks:true,eyes:'#e0d040',wide:.8,len:8},weapon:'spear'}});

/* ---- squad units (Barracks) ---- */
const _uPal={armor:'#6a7282',armorHi:'#a8b0bc',armorDk:'#3c4250',mail:'#525a68',cloth:'#2d4c8a',clothDk:'#1d3260',trim:'#b89058',trimDk:'#7a5a30',leather:'#5e3d24',leatherDk:'#3c2716',skin:'#c99070',skinDk:'#9a6248',hair:'#3a281c'};
RIG.add('u_militia',{body:{stride:.98},skin:{bulk:.95,pal:Object.assign({},_uPal,{armor:'#6a5a44',armorHi:'#9a8a6a',armorDk:'#4a3e2e',mail:'#5a4a38',cloth:'#5a6a3a',clothDk:'#3a4628'}),
 legs:{knee:false},feet:'boot',skirt:[{n:2,w:15,len:18,col:'cloth'}],torso:{col:'armor',bands:false,strap:true},gorget:false,shoulders:'none',head:{hair:'short'},weapon:'sword'}});
RIG.add('u_footman',{body:{},skin:{pal:_uPal,legs:{kneeRim:'trim'},feet:'boot',skirt:[{n:2,w:16,len:20,col:'cloth',trim:'trim'}],torso:{emblem:'tower'},gorgetRim:'trim',pR:.85,shoulders:'pauldron',head:{hair:'short',beard:'short'},weapon:'sword',offhand:'kite',shieldEmblem:'tower'}});
RIG.add('u_spear',{body:{atk:'thrust',wCarry:2.9,weaponLen:40,carryL:[.45,.35,.5,1.2]},skin:{pal:Object.assign({},_uPal,{cloth:'#7a2a2a',clothDk:'#4a1a1a',shaft:'#6a4a2c'}),legs:{kneeRim:'trim'},feet:'boot',skirt:[{n:2,w:15,len:22,col:'cloth',trim:'trim'}],torso:{bands:true},gorgetRim:'trim',pR:.8,shoulders:'pauldron',head:{hair:'short'},weapon:'spear'}});
RIG.add('u_mage',{body:{atk:'cast',carryR:[.15,.2,.05,.45],carryL:[.15,.2,.05,.45],swingL:1,shW:13,torso:[13,11.5,8,.72],belt:[11,3.4,7.5]},skin:{pal:Object.assign({},_uPal,{armor:'#3a4a7a',armorHi:'#6a7ab0',armorDk:'#26305a',cloth:'#3a4a7a',clothDk:'#26305a',trim:'#c8b070',glow:'#8ac8ff'}),
 legs:{knee:false,thigh:'armorDk',shin:'leatherDk'},feet:'boot',skirt:[{n:8,len:30,w:9,col:'cloth',col2:'clothDk',rx:11,rz:7.5,follow:.8,taper:1.1,dz:4,trim:'trim'}],torso:{col:'armor',emblem:'gem',bands:false},gorget:false,shoulders:'none',
 arms:{upper:'armor',fore:'armor',elbow:false,hand:'skin',handR:3.2,uw:4,ew:3.6,fw:3.8,hw:3.2},head:{hair:'long',len:12,beard:'long'}}});
RIG.add('u_ranger',{body:{atk:'cast',carryR:[.2,.2,.05,.5],carryL:[.2,.2,.05,.5],swingL:1,shW:12.5,torso:[12.5,11.5,7.5,.72],belt:[10.5,3.2,7],stride:1.05},skin:{pal:Object.assign({},_uPal,{armor:'#4a5a34',armorHi:'#7a8a54',armorDk:'#2e3a22',cloth:'#3e4a2c',clothDk:'#2a3220',glow:'#ffe2a0'}),
 legs:{knee:false,thigh:'leatherDk',shin:'leather'},feet:'boot',skirt:[{n:6,len:20,w:8,col:'cloth',col2:'clothDk',rx:11,rz:7.5,jag:1}],torso:{col:'leather',strap:true,bands:false},gorget:false,shoulders:'leaf',
 arms:{upper:'armorDk',fore:'leather',elbow:false,hand:'skin',handR:3.2,uw:3.8,ew:3.4,fw:3.6,hw:3},head:{hair:'long',len:14,female:true,ears:'elf'}}});
RIG.add('u_champ',{body:{shW:16,torso:[17,12.5,9.5,.78],belt:[14,3.8,9]},skin:{bulk:1.08,pal:Object.assign({},_uPal,{armor:'#8a8070',armorHi:'#d8ccb0',armorDk:'#5a5246',cloth:'#7a2a2a',clothDk:'#4a1a1a',trim:'#e0b860'}),
 legs:{kneeRim:'trim'},feet:'boot',skirt:[{n:2,w:17,len:24,col:'cloth',trim:'trim',emblem:'sun'}],torso:{emblem:'sun'},gorgetRim:'trim',pR:1.15,shoulders:'pauldron',head:{hair:'short',beard:'full'},weapon:'sword',offhand:'kite',shieldEmblem:'sun'}});
RIG.add('u_xbow',{body:{atk:'cast',carryR:[.6,.2,.2,1.0],carryL:[.8,.25,.5,.8],swingL:.3},skin:{pal:Object.assign({},_uPal,{cloth:'#5a4a2a',clothDk:'#3a301a',glow:'#e8d8b0'}),legs:{knee:false},feet:'boot',skirt:[{n:2,w:15,len:20,col:'cloth'}],torso:{col:'leather',strap:true,bands:false},gorget:false,shoulders:'none',head:{hair:'short',beard:'short'}}});
RIG.add('u_knight',{body:{shW:16.5,torso:[17.5,12.5,10,.78],belt:[14.5,3.8,9.2],stride:.95},skin:{bulk:1.12,pal:Object.assign({},_uPal,{armor:'#6a7888',armorHi:'#c0ccd8',armorDk:'#3a4250',cloth:'#2a2a3a',clothDk:'#18181f',trim:'#c0c8d0'}),legs:{kneeRim:'trim'},feet:'boot',skirt:[{n:2,w:18,len:24,col:'cloth',trim:'trim'}],torso:{emblem:'tower'},gorgetRim:'trim',pR:1.2,shoulders:'pauldron',head:{hair:'bald',beard:'full'},weapon:'sword',offhand:'kite',shieldEmblem:'tower'}});
RIG.add('u_worker',{body:{stride:.95,carryR:[.3,.2,.1,.7],wCarry:2.2,carryL:[.25,.2,.05,.6],swingL:.9},skin:{bulk:.92,pal:Object.assign({},_uPal,{armor:'#8a7050',armorHi:'#b8a078',armorDk:'#5a4630',mail:'#6a5640',cloth:'#7a6a44',clothDk:'#4a3e28',blade:'#9aa0a8'}),
 legs:{knee:false,thigh:'clothDk',shin:'leatherDk'},feet:'boot',skirt:[{n:2,w:14,len:14,col:'cloth'}],torso:{col:'cloth',bands:false,strap:true},gorget:false,shoulders:'none',arms:{upper:'cloth',fore:'skin',elbow:false,hand:'skin',handR:3.2,uw:4.2,ew:3.8,fw:3.8,hw:3.2},head:{hair:'short'},weapon:'axe'}});

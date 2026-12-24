import assert from 'node:assert/strict';
import {test} from 'node:test';
import {LEGACY_IDS,EXPANSION_COMPANIONS,EXPANSION_SHOP_COMPANIONS,ALL_COMPANIONS,companionById,buildCompanion,autoProgress,characterSkills,chasePassives,COMBO_PASSIVES,CHASE_PASSIVES,scaleSkill,newProfile,parseProfile,parseInventory,isGearItem,loadoutOf,withGear,profileTeam,applyProfileAction,NEW_PROGRESS,mainCharacter,HERO_STATS,type CharacterProgress,type GearItem} from '../../../src/core';

/** 14 bị động riêng của Xạ thủ/Sát thủ mở rộng (mã cũ rb0xx_…, nay theo tên). */
const UNIQUE_PASSIVES=new Set(Object.entries(LEGACY_IDS).filter(([old,id])=>old.startsWith("rb")&&id in CHASE_PASSIVES).map(([,id])=>id));

test('14 new registry entries have own base stats, slots, P1+P2+P3+P4 and no second element chase',()=>{
 assert.equal(EXPANSION_COMPANIONS.length,14);assert.equal(UNIQUE_PASSIVES.size,14);assert.equal(new Set(EXPANSION_COMPANIONS.map(f=>f.id)).size,14);
 for(const f of EXPANSION_COMPANIONS){
  assert.deepEqual(companionById(f.id),f);
  const marksman=f.profession==='xaThu';
  assert.deepEqual([f.maxHp,f.atk,f.def,f.extras],[HERO_STATS[f.id]!.maxHp,HERO_STATS[f.id]!.atk,HERO_STATS[f.id]!.def,HERO_STATS[f.id]!.extras]);
  assert.equal(f.comboPassive,marksman?'pursuit':'resonance');assert.equal(COMBO_PASSIVES[f.comboPassive!].value,.2);
  const chase=chasePassives(f);assert.equal(chase.length,3);// Xạ thủ nhận Chờ thời khống chế, Sát thủ nhận Chờ thời phá giáp để không trùng tín hiệu với Cơ hội của nghề (19/11/2026).
  assert.equal(chase[0],marksman?'assassinPrepared':'marksmanPrepared');
  assert.equal(chase[1],`${f.element}1`);assert.ok(UNIQUE_PASSIVES.has(chase[2]!),chase[2]);chase.forEach(id=>assert.ok(CHASE_PASSIVES[id]));
  const skills=characterSkills(f.profession,f.element,f.id);assert.deepEqual(skills.map(s=>s.slot),[1,2,3,4,5,6]);
  assert.equal(skills[3]!.character,f.id);assert.equal(skills[3]!.ultimate,true);
  for(const level of [1,10,20,30]){
   const built=buildCompanion(f,autoProgress(level,null));
   assert.equal(built.maxHp,Math.round(f.maxHp*(1+.03*(level-1))));
   assert.equal(built.atk,Math.round(f.atk*(1+.03*(level-1))));
   assert.equal(built.def,Math.round(f.def*(1+.03*(level-1))));
   for(const skillLevel of [1,3,5]) for(const skill of skills) assert.ok(Number.isFinite(scaleSkill(skill,skillLevel).cost));
  }
 }
});

test('price is 1500 each, đã mở bán và dùng được trong đội',()=>{
 for(const {fighter,price} of EXPANSION_SHOP_COMPANIONS){
  assert.equal(price,1500);assert.ok(ALL_COMPANIONS.some(f=>f.id===fighter.id));
  const p={...newProfile(),gold:100000,companions:{...newProfile().companions,[fighter.id]:NEW_PROGRESS}};
  assert.deepEqual(profileTeam(p,[fighter.id]).map(f=>f.id),['dinhBoLinh',fighter.id]);
  assert.equal(applyProfileAction({...newProfile(),gold:100000},{type:'buyCompanion',character:fighter.id}).ok,true);
 }
 for(const profession of ['xaThu','satThu'] as const){
  const main=mainCharacter('kim',profession);
  assert.equal(main.profession,profession);assert.deepEqual([main.maxHp,main.atk,main.def],profession==='xaThu'?[475,55,9]:[450,58,8]);
  assert.deepEqual(characterSkills(profession,'kim').map(s=>s.slot),[1,2,3,4,5,6]);
 }
});

test('save migration is idempotent and preserves old investments and unreleased roster',()=>{
 const fresh=newProfile();const cp:CharacterProgress={...NEW_PROGRESS,level:20,xp:123,skillPoints:7,skillLevels:{o1:3,o4:2},branches:[]};
 const raw={...fresh,profession:'cungThu',gold:9876,main:cp,companions:{...fresh.companions,docAnh:cp},bag:[{id:'g7',slot:'vuKhi',profession:'cungThu',element:'kim',tier:2,set:'none'}],loadouts:{docAnh:{weapons:{cungThu:'g7'},slots:{}}},nextItemId:8};
 const before=structuredClone(raw);const p=parseProfile(raw);
 assert.deepEqual(raw,before);assert.equal(p.profession,'xaThu');
 assert.equal(p.gold,9876);assert.deepEqual(p.main,cp);assert.deepEqual(p.companions.docAnh,cp);
 assert.equal(p.bag[0]!.profession,'xaThu');assert.equal(p.bag[0]!.id,'g7');assert.deepEqual(p.loadouts.docAnh!.weapons,{xaThu:'g7'});
 assert.deepEqual(parseProfile(p),p);assert.equal(p.nextItemId,8);
});

test('alias collision keeps both weapons in bag; canonical equipped key wins deterministically',()=>{
 const item=(id:string,profession:string)=>({id,profession,slot:'vuKhi',element:'kim',tier:2,set:'none'});
 const parsed=parseInventory({bag:[item('g1','cungThu'),item('g2','xaThu')],loadouts:{bachNoLang:{weapons:{cungThu:'g1',xaThu:'g2'},slots:{}}}});
 assert.equal(parsed.bag.length,2);assert.deepEqual(parsed.loadouts.bachNoLang!.weapons,{xaThu:'g2'});
 assert.equal(isGearItem({...item('x','xaThu'),profession:undefined}),false);
 const profile={...newProfile(),...parsed};const gear=loadoutOf(profile,'bachNoLang');
 const base=EXPANSION_COMPANIONS[0]!;const equipped=withGear(base,gear);assert.ok(equipped.atk>base.atk);
 const canonical:GearItem={id:'z',slot:'vuKhi',profession:'satThu',element:'kim',tier:2,set:'none'};assert.equal(isGearItem(canonical),true);
});

test('nested battle/arena/Destiny snapshots normalize only profession aliases without retuning history',async()=>{
 const {migrateStoredProfessionAliases,withComboPassive}=await import('../../../src/core');
 const old={seq:19,battle:{seed:71,sides:[{fighters:[{profession:'cungThu',hp:32,energy:44,skills:['legacy'],skillLevels:{legacy:3}}]}]},survival:{snapshot:{config:{profession:'cungThu',atk:81}}},destiny:{snapshot:{equipment:[{profession:'cungThu',id:'g5'}]}},label:'cungThu'};
 const input=structuredClone(old);const migrated=migrateStoredProfessionAliases(old);
 assert.equal(migrated.battle.sides[0]!.fighters[0]!.profession,'xaThu');assert.equal(migrated.survival.snapshot.config.profession,'xaThu');
 assert.equal(migrated.destiny.snapshot.equipment[0]!.profession,'xaThu');assert.equal(migrated.label,'cungThu');
 assert.equal(migrated.battle.sides[0]!.fighters[0]!.hp,32);assert.equal(migrated.seq,19);assert.deepEqual(old,input);assert.deepEqual(migrateStoredProfessionAliases(migrated),migrated);
 const legacy={...EXPANSION_COMPANIONS[0]!,profession:'cungThu'};
 const rebuilt=withComboPassive(legacy as unknown as typeof EXPANSION_COMPANIONS[number]);assert.equal(rebuilt.profession,'xaThu');assert.equal(rebuilt.atk,legacy.atk);
});

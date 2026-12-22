export function targetForm(rating:number){
 if(rating<3)return 3;
 if(rating<4)return 5;
 if(rating<5)return 7;
 if(rating<6)return 8;
 return Math.min(16,9+Math.floor((rating-6)*2));
}

export function postMatchForm(form:number,_won:boolean,injured:boolean,random:number,performance=6){
 const target=targetForm(performance)-(injured?.35:0);
 const drift=Math.max(-.88,Math.min(.88,(target-form)*.20));
 const up=.12+Math.max(0,drift),down=.12+Math.max(0,-drift);
 return Math.max(0,Math.min(16,form+(random<up?1:random>1-down?-1:0)));
}

export function inactiveForm(form:number,roll:number){
 if(form<=3)return form;
 if(form===16)return roll<.5?14:15;
 const chance=form>=14?1:form>=12?.95:form>=10?.85:form>=8?.70:form>=6?.50:.25;
 return form-Number(roll<chance);
}

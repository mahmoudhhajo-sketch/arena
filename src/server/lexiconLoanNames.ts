import {LOANS} from '../constants/loans';
import {records,put} from './records';
/** Run with the lexicon release. Existing loan economics are deliberately preserved. */
export async function migrateLexiconLoanNames(tx:any){
 let changed=0;
 for(const loan of await records('loan',tx)){
  const offer=LOANS.find(o=>o.id===loan.offerId);
  if(!offer||offer.id.startsWith('imperial')||loan.lender===offer.lender)continue;
  await put('loan',loan.id,{...loan,lender:offer.lender},tx);changed++;
 }
 return changed;
}

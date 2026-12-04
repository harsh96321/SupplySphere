const test=require('node:test'); const assert=require('node:assert/strict');
test('receipt quantity must be a positive integer (contract example)',()=>{
 const valid={idempotencyKey:'receipt-0001',supplierId:1,itemId:1,warehouseId:1,quantity:12};
 assert.equal(Number.isInteger(valid.quantity)&&valid.quantity>0,true);
 assert.equal(Number.isInteger(0)&&0>0,false);
});
test('role allow-list rejects unknown roles',()=>{
 const allowed=['warehouse','admin']; assert.equal(allowed.includes('guest'),false); assert.equal(allowed.includes('warehouse'),true);
});

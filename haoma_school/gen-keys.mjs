const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
console.log('LICENSE_PRIVATE_JWK=',JSON.stringify(await crypto.subtle.exportKey('jwk',k.privateKey)));
console.log('PUBLIC_JWK (يوضع داخل المنظومة)=',JSON.stringify(await crypto.subtle.exportKey('jwk',k.publicKey)));
console.log('SESSION_SECRET=',crypto.randomUUID()+crypto.randomUUID());
console.log('ADMIN_KEY=',crypto.randomUUID()+crypto.randomUUID());

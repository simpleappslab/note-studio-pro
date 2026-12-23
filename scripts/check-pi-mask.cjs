const test = require('node:test');
const assert = require('node:assert/strict');
const {scan} = require('../dist/pi-mask');

test('nested JSON retains exact diagnostic numbers and handles repeated personal data', () => {
  const input = '{"count":90071992547409991,"firstName":"Demo","firstName":"Demo","headers":{"authorization":"Bearer example"},"unknown":[{"phone":"1234567890"}]}';
  assert.equal(scan(input).text, '{"count":90071992547409991,"firstName":"[PERSON_1]","firstName":"[PERSON_1]","headers":{"authorization":"[SECRET_1]"},"unknown":[{"phone":"[PHONE_1]"}]}');
});

test('learned field masks future opaque values and structured data', () => {
  const suggested = scan('{"replyChannel":"mock@example.test"}', {learn:true});
  assert.deepEqual(suggested.suggestions,['replyChannel']);
  assert.deepEqual(scan('{"replyChannel":"mock@example.test"}').suggestions,[]);
  const opts = {fields:suggested.suggestions};
  assert.equal(scan('replyChannel=private-alias status=502', opts).text,'replyChannel=[CUSTOM_1] status=502');
  assert.equal(scan('{"replyChannel":{"private":"alias"},"status":502}',opts).text,'{"replyChannel":"[CUSTOM_1]","status":502}');
});

test('respects disabled categories and masks complete headers, embedded JSON and free text', () => {
  assert.equal(scan('email=demo@example.test', {disabled:['EMAIL']}).text,'email=demo@example.test');
  assert.equal(scan('Cookie: sid=abc; other=xyz\nstatus=401').text,'Cookie: [SECRET_1]\nstatus=401');
  assert.equal(scan('WARN body={"address":["x","y"],"code":"ERR_400"}').text,'WARN body={"address":"[ADDRESS_1]","code":"ERR_400"}');
  assert.equal(scan('reply to mock@example.test about 123-45-6789').text,'reply to [EMAIL_1] about [ID_1]');
  const nested = JSON.stringify({body:JSON.stringify({password:'abc'})});
  assert.equal(JSON.parse(JSON.parse(scan(nested).text).body).password,'[SECRET_1]');
});

test('masks credentials that appear without a known field name', () => {
  // Built from parts so secret scanners do not flag this file.
  const secrets = [['AK','IAIOSFODNN7EXAMPLE'], ['gh','p_abcdefghijklmnopqrstuvwxyz0123456789'], ['sk','-proj-abcdefghijklmnopqrstuvwx1234'],
    ['ey','JhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0In0.c2lnbmF0dXJl']].map(parts => parts.join(''));
  for (const secret of secrets) assert.equal(scan('using ' + secret + ' now').text, 'using [SECRET_1] now');
  assert.equal(scan('DB=postgres://admin:S3cret@db.internal:5432/app').text, 'DB=postgres://[SECRET_1]@db.internal:5432/app');
  const key = ['-----BEGIN RSA PRIVATE', ' KEY-----\nMIIEexample\nabc\n-----END RSA PRIVATE', ' KEY-----'].join('');
  assert.equal(scan('before\n' + key + '\nafter').text, 'before\n[SECRET_1]\nafter');
  assert.equal(scan(JSON.stringify({note:key})).text, '{"note":"[SECRET_1]"}');
  assert.equal(scan('using ' + secrets[0], {disabled:['SECRET']}).text, 'using ' + secrets[0]);
});

test('masks prefixed secret fields and leaves ordinary fields alone', () => {
  assert.equal(scan('DB_PASSWORD=hunter2').text, 'DB_PASSWORD=[SECRET_1]');
  assert.equal(scan('{"aws_secret_access_key":"abc","privateKey":"def"}').text, '{"aws_secret_access_key":"[SECRET_1]","privateKey":"[SECRET_2]"}');
  for (const text of ['max_tokens=4096', '{"next_page_token":"abc","primaryKey":"id"}', 'see https://example.test/a:b?x=1', 'ssh://git@example.test/repo'])
    assert.equal(scan(text, {disabled:['EMAIL']}).text, text);
});

test('masks valid card numbers but keeps other long numbers', () => {
  assert.equal(scan('paid 4111 1111 1111 1111 today').text, 'paid [ID_1] today');
  for (const text of ['paid 4111 1111 1111 1112 today', 'at 1700000000000 ms', 'trace 9007199254740991']) assert.equal(scan(text).text, text);
});

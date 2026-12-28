'use strict';
/* 학생용 웹사이트에만 들어가는 부분. 계정과 서버가 없고, 기록은 이 기기에만 저장한다. */
const HOST = {
  name: '고2 내신·수능 공부방', acct: () => false, save: null,
  rows: row => row('여는 방법', Pwa.app ? '설치한 앱' : '인터넷 브라우저', Pwa.app ? '' : '홈 화면에 추가하면 기록이 더 안전하게 유지됩니다.') + row('오프라인 학습', Pwa.off ? '준비됨' : '아직 준비 중', Pwa.off ? '인터넷이 끊겨도 모든 문제와 해설을 볼 수 있습니다.' : '인터넷에 연결된 상태로 잠시 켜 두면 저장이 끝납니다.'),
  ask: '문제와 해설을 복사해 드려요. 쓰고 있는 AI 서비스에 붙여 넣거나, 선생님·보호자에게 보내 물어보세요. 이 앱이 자동으로 보내는 내용은 없어요.',
  askTo: '<p class="sub">AI 서비스마다 쓸 수 있는 나이가 다릅니다. 보호자와 함께 확인하고, 이름·학교 같은 개인정보는 적지 마세요. AI의 답은 틀릴 수 있으니 이 앱의 해설과 비교해 보세요.</p>',
  top: v => Pwa.top(v), extra: () => Pwa.extra(), begin: () => Pwa.start(), start: boot => boot()
};
const Sync = { on: false, state: 'off', admin: false, id: null, touch() { }, start() { }, share() { }, flush() { }, async pull() { }, async shared() { return [] } };

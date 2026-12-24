// 휴대폰에서 전체 화면으로 플레이하게 돕는다. (웹 빌드의 index.html 이 불러온다)
// - 첫 터치에 전체 화면으로 바꾸고 가로로 고정한다. 나가면 왼쪽 아래 단추로 다시 들어간다.
// - 전체 화면 기능이 없는 브라우저(아이폰 사파리 등)에는 "홈 화면에 추가" 안내를 한 번 보여 준다.
// - 세로로 들고 있으면 가로로 돌리라고 알려 준다.
(function () {
	var touch = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
	if (!touch) return;
	var root = document.documentElement;
	var request = root.requestFullscreen || root.webkitRequestFullscreen;
	var installed = window.navigator.standalone === true ||
		window.matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
	var asked = false;

	function isFull() {
		return !!(document.fullscreenElement || document.webkitFullscreenElement);
	}

	function enter() {
		if (!request || isFull()) return;
		try {
			var done = request.call(root, {navigationUI: 'hide'});
			var lock = function () {
				if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {});
			};
			if (done && done.then) done.then(lock).catch(function () {});
			else lock();
		} catch (e) { /* 막힌 브라우저에서는 그냥 둔다 */ }
	}

	function make(css, text) {
		var el = document.createElement('div');
		el.style.cssText = 'position:fixed;z-index:50;font-family:sans-serif;color:#fff;' + css;
		el.textContent = text;
		document.body.appendChild(el);
		return el;
	}

	function setup() {
		var button = make('left:10px;bottom:10px;width:44px;height:44px;border-radius:22px;background:#0b3d5ccc;' +
			'border:2px solid #9be7f5;font-size:24px;line-height:42px;text-align:center;box-sizing:border-box;display:none', '⛶');
		button.setAttribute('aria-label', '전체 화면');
		var turn = make('left:0;top:0;right:0;bottom:0;background:#061d2af2;display:none;align-items:center;' +
			'justify-content:center;text-align:center;font-size:20px;line-height:1.6;padding:24px', '휴대폰을 가로로 돌려 주세요 ↻');
		var hint = null;
		if (!request && !installed && !localStorage.getItem('cw_home_hint')) {
			hint = make('left:50%;top:8px;transform:translateX(-50%);max-width:92%;background:#0b3d5cee;border:2px solid #9be7f5;' +
				'border-radius:12px;padding:8px 14px;font-size:14px;line-height:1.5;text-align:center',
				'전체 화면으로 하려면 공유 버튼 → "홈 화면에 추가" 후 홈 화면 아이콘으로 실행하세요. (눌러서 닫기)');
			hint.addEventListener('touchend', function (e) {
				e.stopPropagation();
				localStorage.setItem('cw_home_hint', '1');
				hint.remove();
			});
		}

		function refresh() {
			button.style.display = request && !installed && asked && !isFull() ? 'block' : 'none';
			turn.style.display = window.innerHeight > window.innerWidth ? 'flex' : 'none';
		}

		button.addEventListener('touchend', function (e) {
			e.stopPropagation();
			e.preventDefault();
			enter();
		});
		// 첫 터치에만 저절로 들어간다. 일부러 나간 뒤에는 단추를 눌러야 다시 들어간다.
		window.addEventListener('touchend', function () {
			if (asked || installed) return;
			asked = true;
			enter();
			setTimeout(refresh, 400);
		}, true);
		['fullscreenchange', 'webkitfullscreenchange'].forEach(function (name) {
			document.addEventListener(name, refresh);
		});
		window.addEventListener('resize', refresh);
		window.addEventListener('orientationchange', refresh);
		refresh();
	}

	if (document.body) setup();
	else document.addEventListener('DOMContentLoaded', setup);
})();

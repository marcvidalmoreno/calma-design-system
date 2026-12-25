// Preview only: what a page does with the overlay events, so the buttons have something to show.
document.addEventListener('click', function (e) {
	var b = e.target.closest('[data-pv-toast]');
	if (b) calmaToast(b.dataset.pvToast, { detail: b.dataset.pvDetail, undo: b.hasAttribute('data-pv-undo') ? function () {} : undefined });
});
document.addEventListener('ds-pick', function (e) {
	calmaToast(e.detail.item.dataset.done, { detail: e.detail.opener.dataset.dsRow, undo: e.detail.item.matches('.ds-menu-item--danger') ? function () {} : undefined });
});
document.addEventListener('ds-confirm', function () { calmaToast('Study deleted', { detail: 'Only in this preview: nothing is deleted.' }); });

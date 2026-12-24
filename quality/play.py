"""Shared player steps for the browser checks."""


def classic(page):
    """The game opens in the harbor. Reach the original single-screen view through the menu, as a player does."""
    page.wait_for_function("typeof Harbor!=='undefined'&&Harbor.active")
    assert page.locator('#harbor').is_visible()
    page.keyboard.press('Escape')
    page.locator('#choices button').filter(has_text='原版潮燈祭畫面').click()
    page.locator('#harbor').wait_for(state='hidden')
    assert page.locator('#journey').is_visible()

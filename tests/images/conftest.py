"""The marker of the image tools' tests that need the network: skip them with `-m "not network"`."""


def pytest_configure(config):
    """Registers the network marker."""
    config.addinivalue_line("markers", "network: the test asks Wikimedia Commons; skip with -m 'not network'")

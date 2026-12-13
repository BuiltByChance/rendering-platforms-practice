"""Run in this directory using Python 3.10+."""
import sys
import unittest
if sys.argv[1:] == ["--answer"]:
    import answer as solution
elif sys.argv[1:]:
    raise SystemExit("Usage: python check.py [--answer]")
else:
    import work as solution


ROOT = "https://docs.example.org/shelf/"
DEEP = ROOT + "books/17/"


class AssetResolution(unittest.TestCase):
    def test_home(self):
        self.assertEqual(solution.asset(ROOT, "assets/site.css"), "assets/site.css")

    def test_wrong_path_is_visible(self):
        self.assertEqual(solution.asset(DEEP, "assets/site.css"), "books/17/assets/site.css")

    def test_deep_page_and_directory(self):
        for page in [DEEP, DEEP + "index.html"]:
            with self.subTest(page=page):
                self.assertEqual(solution.asset(page, "../../assets/site.css?v=3#top"),
                                 "assets/site.css")

    def test_published_prefix(self):
        self.assertEqual(solution.asset(DEEP, "/shelf/assets/site.css"), "assets/site.css")
        self.assertIsNone(solution.asset(DEEP, "/assets/site.css"))
        self.assertIsNone(solution.asset(DEEP, "/shelf-other/assets/site.css"))

    def test_external(self):
        self.assertIsNone(solution.asset(DEEP, "https://static.example.org/shelf/assets/site.css"))


if __name__ == "__main__":
    unittest.main(argv=[sys.argv[0]], verbosity=2)

"""Prepare direct ZIP links for the Pages artifact without committing version changes."""
from pathlib import Path
import json
import os
import re
from urllib.request import Request, urlopen

repo = "yufuyh/yufuyh"
products = {"cwf": "畅玩助手", "shj": "时间助手"}
site = Path(__file__).resolve().parents[1]


def published_zip(code, name):
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "YUFU-Pages"}
    if os.environ.get("GITHUB_TOKEN"):
        headers["Authorization"] = "Bearer " + os.environ["GITHUB_TOKEN"]
    url = f"https://api.github.com/repos/{repo}/releases/tags/{code}"
    with urlopen(Request(url, headers=headers), timeout=30) as response:
        release = json.load(response)
    current = re.fullmatch(re.escape(name) + r" v([0-9]+\.[0-9]+\.[0-9]+)", release["name"])
    if not current or release["draft"] or release["tag_name"] != code:
        raise ValueError(f"未找到已发布的 {name}")
    filename = f"{code.upper()}-v{current[1]}.zip"
    expected = f"https://github.com/{repo}/releases/download/{code}/{filename}"
    for asset in release["assets"]:
        if (asset["browser_download_url"] == expected and asset["state"] == "uploaded"
                and asset["size"] > 0 and asset.get("digest", "").startswith("sha256:")):
            print(name, filename, asset["digest"])
            return expected
    raise ValueError(f"发布记录与附件不匹配 {filename}")


def render(folder, urls):
    for filename, expected in (("index.html", 2), ("changwan.html", 2), ("shijian.html", 2)):
        page = folder / filename
        text, count = re.subn(r'(data-download="(cwf|shj)" href=")[^"]+',
                              lambda m: m[1] + urls[m[2]], page.read_text(encoding="utf8"))
        if count != expected:
            raise ValueError(f"下载入口数量异常 {filename}")
        page.write_text(text, encoding="utf8")
    (folder / "downloads.json").write_text(json.dumps(urls, indent=2) + "\n", encoding="utf8")


if __name__ == "__main__":
    render(site, {code: published_zip(code, name) for code, name in products.items()})

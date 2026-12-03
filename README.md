# DankaguPL Scatter Analyzer

Explore chart difficulty and note accuracy in *Touhou Danmaku Kagura Phantasia Lost*. Open a report to see your scores, then choose **Compare with…** to overlay a previous session or another player’s report. Hover over a point to see the matching chart in both reports.

[Open DankaguPL Lab](https://jesselioh.github.io/dankagu/#scatter-analyzer) · [Latest Windows x64 release](https://github.com/JesseLiOH/DankaguPL-Scatter-Analyzer/releases/latest)

Choose **View sample report** on the hosted analyzer to explore a report based on real plays with example song names and IDs. Both 4K and 6K are selected when you open a report in the web viewer.

The web edition reads Analyzer CSVs on your device. To open a game save (`.sv`) online, confirm the prompt to send that file to the dedicated save reader. The service processes the save in memory, returns the analysis to your browser and discards the file. For fully local save analysis, download the Windows edition.

The hosted web analyzer and Windows v1.9.3 can both verify validation stamps from either edition. The web analyzer computes the CSV’s SHA-256 digest locally and sends the digest, encrypted stamp, row count, and report format to its validation service. The CSV itself stays on your device. An unsigned report or an unavailable service leaves the report unverified. Readable reports with altered contents open with an integrity warning.

**Download CSV** exports the current save’s analyzed chart records, including rows hidden by filters. Reports from the hosted save reader include a validation stamp. Windows displays the signed generation time separately from the browser’s local file modification time. Downloading an imported CSV returns the original file.

Report rows supply the chart names and ratings. You can filter by key mode, difficulty, achievement, chart rating, accuracy and Music ID. **Statistics** uses the points within the active chart filters. The **Change** column shows the difference in percentage points between the two reports.

## Run locally

Serve the repository with any static HTTP server. For example, from its root run the following command and open `http://localhost:8000/src/app/`.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Self-hosting the static viewer is sufficient to read CSV reports. To accept game saves and verify report stamps on your site, set the save endpoint in `src/app/config.js` to the HTTPS `/analyze` URL of a compatible service. The viewer uses `/verify-report` on the same origin for validation. Allow your site’s origin in the service’s CORS configuration.

To offer your own public sample, set `data-sample-url` on the `load-sample` button in `src/app/index.html` to an unsigned sample CSV served from the same origin.

For a first comparison, generate two small reports with invented chart titles and results. Open `demo-reports/current.csv` in the viewer and select `demo-reports/previous.csv` as the comparison. These examples use the unsigned legacy CSV format, so their validation status is *unverified*.

```sh
node tools/demo-reports.mjs
```

## Development

The browser interface and scatter plot live in `src/app/`. The web worker and report parser live in `src/engine/`. See the [worker example](docs/worker.md) to load a report from another browser application. The application runs as static files. For development tests, use Node.js 22.12 or later.

```sh
npm ci
npm test
```

## 中文

网页版在本机读取 Analyzer 导出的 CSV。在线打开游戏存档时，会先询问是否允许将所选 `.sv` 发送给存档解析服务。服务在内存中解析文件并返回结果。希望全程离线读取存档时，可以下载 Windows 版。载入当前报告，再点击「选择比较文件」即可比较自己的两次成绩，也可以使用其他玩家分享的报告。将鼠标移到散点上可以查看同曲同谱面的成绩，点击「统计数据」可以比较当前筛选范围内的准确度分布。

## License

The [MIT License](LICENSE) applies to the original source and documentation published in this repository. The desktop release, game data and third-party materials are outside the scope of this grant.

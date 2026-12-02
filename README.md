# DankaguPL Scatter Analyzer

Explore chart difficulty and note accuracy in *Touhou Danmaku Kagura Phantasia Lost*. Open a report to see your scores, then choose **Compare with…** to overlay a previous session or another player’s report. Hover over a point to see the matching chart in both reports.

[Open DankaguPL Lab](https://jesselioh.github.io/dankagu/#scatter-analyzer) · [Windows x64 release v1.9.2](https://github.com/JesseLiOH/DankaguPL-Scatter-Analyzer/releases/tag/v1.9.2)

The web edition reads Analyzer CSVs on your device. To open a game save (`.sv`) online, confirm the prompt to send that file to the dedicated save reader. The service processes the save in memory, returns the analysis to your browser and discards the file. For fully local save analysis, download the Windows edition.

For imported CSVs, the web reader checks the table structure. Desktop report-stamp verification is available in the Windows app. Download CSV exports the current save’s analyzed chart records, including rows hidden by filters. Reports from the hosted save reader include a validation stamp that Windows v1.9.2 can verify. Windows may separately flag the file modification time because the browser sets it when saving the download. You can reopen these reports in the web viewer for comparison. Downloading an imported CSV returns the original file. Report rows supply the chart names and ratings. You can filter by key mode, difficulty, achievement, chart rating, accuracy and Music ID. **Statistics** uses the points within the active chart filters. The **Change** column shows the difference in percentage points between the two reports.

## Run locally

Serve the repository with any static HTTP server. For example, from its root run the following command and open `http://localhost:8000/src/app/`.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Self-hosting the static viewer is sufficient for CSV reports. To accept game saves on your own site, set the save endpoint in `src/app/config.js` to the HTTPS URL of a compatible save reader. Allow your site’s origin in the reader’s CORS configuration.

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

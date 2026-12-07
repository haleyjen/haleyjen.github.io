## **一、基本排版**

| 代码               | 作用                   |
| ------------------ | ---------------------- |
| `\textbf{文字}`    | 加粗                   |
| `\underline{文字}` | 下划线                 |
| `\vspace{3cm}`     | 垂直留白3厘米          |
| `\hspace{2cm}`     | 水平留白2厘米          |
| `\quad`            | 水平空格               |
| `\qquad`           | 更大的水平空格         |
| `\\`               | 换行                   |
| `\newpage`         | 强制分页               |
| `\noindent`        | 取消首行缩进           |
| `%`                | 注释，后面的内容不显示 |

源代码中空出一行，就表示开始一个新的段落。

## **二、数学公式**

数学公式需要放在两个 `$` 之间，例如 `$x^2+1$`。

| LaTeX 代码         | 显示效果             |
| ------------------ | -------------------- |
| `x^2`              | \(x^2\)              |
| `x^{m+1}`          | \(x^{m+1}\)          |
| `x_1`              | \(x_1\)              |
| `\frac{a}{b}`      | \(\frac{a}{b}\)      |
| `\sqrt{2}`         | \(\sqrt{2}\)         |
| `\sqrt[3]{8}`      | \(\sqrt[3]{8}\)      |
| `\pm`              | \(\pm\)              |
| `\times`           | \(\times\)           |
| `\div`             | \(\div\)             |
| `\neq`             | \(\neq\)             |
| `\geq`             | \(\geq\)             |
| `\leq`             | \(\leq\)             |
| `\left\|x\right\|` | \(\left\|x\right\|\) |
| `\pi`              | \(\pi\)              |

## **三、几何常用符号**

| LaTeX 代码       | 显示效果           |
| ---------------- | ------------------ |
| `\triangle ABC`  | \(\triangle ABC\)  |
| `\angle ABC`     | \(\angle ABC\)     |
| `90^\circ`       | \(90^\circ\)       |
| `AB\parallel CD` | \(AB\parallel CD\) |
| `AB\perp CD`     | \(AB\perp CD\)     |
| `\cong`          | \(\cong\)          |
| `\sim`           | \(\sim\)           |
| `\odot O`        | \(\odot O\)        |
| `\because`       | \(\because\)       |
| `\therefore`     | \(\therefore\)     |
| `\alpha`         | \(\alpha\)         |
| `\beta`          | \(\beta\)          |

## **四、标题设置**

```
\section{常用辅助线}

\subsection{角分线}

\subsection{倍长中线}
```

`\section` 是一级标题，`\subsection` 是二级标题。如果不想使用 LaTeX 自动生成的章节编号，可以在命令后面加一个星号，例如 `\section*{一 常用辅助线}`。

## **五、图片大小调整**

```
\includegraphics[width=5cm]{figure1.png}
```

你只需要修改 `5cm`，就可以改变图形大小。

也可以使用：

```
\includegraphics[width=0.4\textwidth]{figure1.png}
```

表示图片宽度占正文宽度的40%。

## **六、实际修改一道数学题**

LaTeX 源代码

```
\example{1}
如图，在$\triangle ABC$中，
$\angle A=90^\circ$，
$AB=3$，$AC=4$，求$BC$的长。

\vspace{5cm}
```

排版效果

**例1**

如图，在 \(\triangle ABC\) 中，\(\angle A=90^\circ\)，\(AB=3\)，\(AC=4\)，求 \(BC\) 的长。

其中 `\example` 是自定义的例题样式命令，并不是 LaTeX 自带的语法，需要模板中预先定义。



## 七、vscode设置

* 安装：LaTeX Workshop。
* 快捷键
  * 编译： ⌘ + Option + B
  * 定位：⌘ + Option + J
  * 双击pdf，定位代码。（设置如下）

```json
{
    "workbench.colorTheme": "Solarized Light",
    "editor.fontSize": 14,
    "editor.lineHeight": 28,
    "editor.wordWrap": "on",
    "editor.wrappingIndent": "none",
    "editor.minimap.enabled": false,
    "editor.lineNumbers": "off",
    "editor.cursorSmoothCaretAnimation": "off",
    "editor.cursorBlinking": "solid",
    "editor.smoothScrolling": false,
    "editor.renderLineHighlight": "none",
    "editor.stickyScroll.enabled": false,
    "editor.suggestOnTriggerCharacters": false,
    "editor.quickSuggestions": {
        "comments": "off",
        "strings": "off",
        "other": "off"
    },
    "editor.scrollBeyondLastLine": false,
    "editor.guides.indentation": false,
    "editor.scrollbar.horizontal": "hidden",
    "window.restoreWindows": "one",
    "files.autoSave": "afterDelay",
    "files.autoSaveDelay": 1000,
    "workbench.reduceMotion": true,
    "outline.followCursor": true,
    "outline.collapseItems": "alwaysExpand",
    "breadcrumbs.enabled": true,

    "latex-workshop.latex.tools": [
        {
            "name": "xelatex",
            "command": "/Library/TeX/texbin/xelatex",
            "args": [
                "-synctex=1",
                "-interaction=nonstopmode",
                "-file-line-error",
                "-halt-on-error",
                "%DOC%"
            ]
        }
    ],
    "latex-workshop.latex.recipes": [
        {
            "name": "XeLaTeX",
            "tools": ["xelatex"]
        }
    ],
    "latex-workshop.latex.recipe.default": "first",
    "latex-workshop.latex.autoBuild.run": "onSave",
    "latex-workshop.view.pdf.viewer": "tab",
    "latex-workshop.synctex.afterBuild.enabled": true,
    "latex-workshop.view.pdf.internal.synctex.keybinding": "double-click",

    "[latex]": {
        "editor.wordWrap": "on",
        "editor.wrappingIndent": "none"
    }
}

```




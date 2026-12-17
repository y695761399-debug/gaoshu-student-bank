window.GAOSHU_GRAPHS = [
  {
    "id": "2026-12-17-函数的概念与性质",
    "xRange": [
      -3,
      3
    ],
    "yRange": [
      -5,
      5
    ],
    "curves": [
      {
        "expr": "a*x**2",
        "label": "y = a x²",
        "color": "#1e5c58"
      }
    ],
    "params": [
      {
        "key": "a",
        "label": "a",
        "min": -2,
        "max": 2,
        "step": 0.1,
        "value": 1
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 1.2,
        "label": "P",
        "draggable": true
      }
    ],
    "caption": "拖动滑块改变参数 a，拖动 P 点观察函数值。a>0 时图像关于 y 轴对称（偶函数），a 的绝对值影响开口大小。"
  },
  {
    "id": "2026-12-17-复合函数",
    "xRange": [
      -6.5,
      6.5
    ],
    "yRange": [
      -1.6,
      1.6
    ],
    "curves": [
      {
        "expr": "sin(a*x)",
        "label": "y = sin(a x)",
        "color": "#1e5c58"
      }
    ],
    "params": [
      {
        "key": "a",
        "label": "a",
        "min": 0.2,
        "max": 3,
        "step": 0.1,
        "value": 1
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 1.2,
        "label": "P",
        "draggable": true
      }
    ],
    "caption": "y = sin(u)，u = a x：拖动参数 a 改变周期 T = 2π/a，观察复合后图像的横向伸缩。"
  },
  {
    "id": "2026-12-17-极限的概念与存在条件",
    "xRange": [
      -1,
      3
    ],
    "yRange": [
      -1,
      5
    ],
    "curves": [
      {
        "expr": "x+1",
        "label": "f(x) = x + 1（x≠1）",
        "color": "#1e5c58"
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 0.4,
        "label": "P",
        "draggable": true
      },
      {
        "curve": 0,
        "x": 1,
        "label": "无定义",
        "draggable": false,
        "hollow": true,
        "y": 2
      }
    ],
    "caption": "x 从左右无限趋近 1 时，f(x) 趋近 2；拖动 P 点向 x=1 靠近。x=1 处本身没有定义，但极限存在。"
  },
  {
    "id": "2026-12-17-极限公式",
    "xRange": [
      -8,
      8
    ],
    "yRange": [
      -0.4,
      1.4
    ],
    "curves": [
      {
        "expr": "sin(x)/x",
        "label": "y = sin x / x",
        "color": "#1e5c58"
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 1.0,
        "label": "P",
        "draggable": true
      },
      {
        "curve": 0,
        "x": 0,
        "label": "x=0 处无定义",
        "draggable": false,
        "hollow": true,
        "y": 1
      }
    ],
    "hlines": [
      {
        "y": 1,
        "label": "y = 1",
        "color": "#b07d2b"
      }
    ],
    "caption": "重要极限：x→0 时 sin x / x → 1。拖动 P 点向 0 靠近，观察函数值趋向水平线 y=1。"
  },
  {
    "id": "2026-12-17-等价无穷小替换",
    "xRange": [
      -2,
      2
    ],
    "yRange": [
      -2,
      2
    ],
    "curves": [
      {
        "expr": "sin(x)",
        "label": "y = sin x",
        "color": "#1e5c58"
      },
      {
        "expr": "x",
        "label": "y = x",
        "color": "#9a3f2d",
        "dash": true
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 0.8,
        "label": "P",
        "draggable": true
      }
    ],
    "caption": "x→0 时 sin x 与 x 几乎重合，所以 sin x ~ x。拖动 P 点靠近 0，比较两条曲线的高度差。"
  },
  {
    "id": "2026-12-17-极限里常用泰勒公式",
    "xRange": [
      -3,
      3
    ],
    "yRange": [
      -2.5,
      2.5
    ],
    "curves": [
      {
        "expr": "sin(x)",
        "label": "y = sin x",
        "color": "#1e5c58"
      },
      {
        "expr": "x - x**3/6",
        "label": "三次泰勒多项式 x − x³/6",
        "color": "#9a3f2d",
        "dash": true
      },
      {
        "expr": "x - x**3/6 + x**5/120",
        "label": "五次泰勒多项式",
        "color": "#285586",
        "dash": true
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 1.3,
        "label": "P",
        "draggable": true
      }
    ],
    "caption": "用多项式逼近 sin x：在 x=0 附近，多项式阶数越高，曲线越贴近 sin x。拖动 P 点比较三条曲线。"
  },
  {
    "id": "2026-12-17-极限计算常用方法",
    "xRange": [
      -1,
      6
    ],
    "yRange": [
      -2,
      11
    ],
    "caption": "x≠3 时 y=(x²−9)/(x−3)=x+3，图像是一条直线，只在 (3,6) 处有一个洞；x→3 时函数值趋近 6，极限就是洞被补上后的纵坐标。拖动 P 点靠近 x=3。",
    "curves": [
      {
        "expr": "(x**2-9)/(x-3)",
        "label": "y = (x²−9)/(x−3)（x≠3）",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "x+3",
        "label": "化简后 y = x + 3（补洞）",
        "color": "#9a3f2d",
        "dash": true,
        "width": 1.6
      }
    ],
    "params": [
      {
        "key": "p",
        "label": "P 的横坐标",
        "min": -0.5,
        "max": 5.6,
        "value": 1.2,
        "step": 0.05
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "p",
        "label": "P",
        "draggable": true,
        "color": "#1e5c58"
      },
      {
        "curve": 0,
        "x": 3,
        "y": 6,
        "label": "空洞 (3,6)",
        "draggable": false,
        "hollow": true,
        "color": "#9a3f2d"
      }
    ],
    "hlines": [
      {
        "y": 6,
        "label": "极限值 y = 6",
        "color": "#b07d2b"
      }
    ],
    "vlines": [
      {
        "x": 3,
        "label": "x = 3",
        "color": "#6b7473"
      }
    ],
    "texts": [
      {
        "at": [
          4.1,
          8.1
        ],
        "text": "洞被补上后的纵坐标 = 6",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-极限7大未定式题型",
    "xRange": [
      0.8,
      20
    ],
    "yRange": [
      0.8,
      3.3
    ],
    "caption": "把 n 连续化为 x：y=(1+1/x)^x 随 x 增大单调上升并趋于水平渐近线 y=e，离散点 n=1,2,… 也单调趋近 e，对应 1^∞ 型未定式。拖动 n 观察。",
    "curves": [
      {
        "expr": "(1+1/x)**x",
        "label": "y = (1+1/x)^x",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "params": [
      {
        "key": "n",
        "label": "n",
        "min": 1,
        "max": 20,
        "step": 1,
        "value": 3
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "n",
        "label": "P",
        "draggable": true,
        "color": "#1e5c58"
      },
      {
        "curve": 0,
        "x": 1,
        "label": "n=1",
        "draggable": false,
        "hollow": true
      },
      {
        "curve": 0,
        "x": 2,
        "draggable": false,
        "hollow": true
      },
      {
        "curve": 0,
        "x": 3,
        "draggable": false,
        "hollow": true
      },
      {
        "curve": 0,
        "x": 4,
        "draggable": false,
        "hollow": true
      },
      {
        "curve": 0,
        "x": 5,
        "draggable": false,
        "hollow": true
      }
    ],
    "hlines": [
      {
        "y": 2.718281828,
        "label": "y = e（水平渐近线）",
        "color": "#b07d2b"
      }
    ],
    "texts": [
      {
        "at": [
          12,
          2.45
        ],
        "text": "单调上升，无限接近 e ≈ 2.718",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-利用夹逼准则",
    "xRange": [
      1,
      30
    ],
    "yRange": [
      0.65,
      1.12
    ],
    "caption": "n 项和 Σ1/√(n²+k) 夹在 n/√(n²+1) 与 n/√(n²+n) 之间；两条包络随 n→∞ 都趋近 1，被夹住的和也只能趋近 1。拖动 n 观察上下界收拢。",
    "curves": [
      {
        "expr": "x/sqrt(x**2+1)",
        "label": "上包络 n/√(n²+1)",
        "color": "#9a3f2d",
        "dash": true,
        "width": 2.0
      },
      {
        "expr": "x/sqrt(x**2+x)",
        "label": "下包络 n/√(n²+n)",
        "color": "#285586",
        "dash": true,
        "width": 2.0
      }
    ],
    "params": [
      {
        "key": "n",
        "label": "n（项数）",
        "min": 1,
        "max": 30,
        "step": 1,
        "value": 5
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "n",
        "label": "上界",
        "draggable": true,
        "color": "#9a3f2d"
      },
      {
        "curve": 1,
        "xParam": "n",
        "label": "下界",
        "draggable": true,
        "color": "#285586"
      }
    ],
    "hlines": [
      {
        "y": 1,
        "label": "极限 1",
        "color": "#b07d2b"
      }
    ],
    "texts": [
      {
        "at": [
          16,
          0.74
        ],
        "text": "柱状面积被两条包络夹住，共同趋于 1",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-海涅定理（归结原则）",
    "xRange": [
      0.08,
      1
    ],
    "yRange": [
      -1.4,
      1.4
    ],
    "caption": "沿 xₙ=1/(nπ)→0，sin(1/x) 恒为 0；沿 yₙ=1/(2nπ+π/2)→0，函数值恒为 1。两条路径的高度不同，故 sin(1/x) 在 x=0 处极限不存在。拖动 P 观察振荡。",
    "curves": [
      {
        "expr": "sin(1/x)",
        "label": "y = sin(1/x)（无限振荡）",
        "color": "#1e5c58",
        "width": 2.2
      }
    ],
    "params": [
      {
        "key": "p",
        "label": "P 的横坐标",
        "min": 0.08,
        "max": 1,
        "value": 0.3,
        "step": 0.005
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "p",
        "label": "P",
        "draggable": true,
        "color": "#1e5c58"
      },
      {
        "curve": 0,
        "x": 0.31831,
        "label": "xₙ（f→0）",
        "draggable": false,
        "hollow": true,
        "color": "#9a3f2d"
      },
      {
        "curve": 0,
        "x": 0.12732,
        "label": "yₙ（f→1）",
        "draggable": false,
        "hollow": true,
        "color": "#285586"
      }
    ],
    "hlines": [
      {
        "y": 0,
        "label": "y = 0",
        "color": "#9a3f2d"
      },
      {
        "y": 1,
        "label": "y = 1",
        "color": "#285586"
      }
    ],
    "texts": [
      {
        "at": [
          0.62,
          1.18
        ],
        "text": "沿不同路径趋于 0，高度不同 → 极限不存在",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-斯托茨定理",
    "xRange": [
      0,
      800
    ],
    "yRange": [
      0,
      320
    ],
    "caption": "把数列看成点 Pₙ=(yₙ,xₙ)=(n³, Σk²)：原点连线斜率 xₙ/yₙ 与相邻点割线斜率都趋于 1/3，说明局部斜率控制整体平均斜率。拖动 n 观察两条斜率。",
    "paramCurves": [
      {
        "xExpr": "t**3",
        "yExpr": "t*(t+1)*(2*t+1)/6",
        "tRange": [
          1,
          9
        ],
        "label": "Pₙ=(n³, Σk²)",
        "color": "#1e5c58",
        "samples": 300
      }
    ],
    "curves": [
      {
        "expr": "x/3",
        "label": "斜渐近线 y = x/3（斜率 1/3）",
        "color": "#b07d2b",
        "dash": true,
        "width": 1.8
      }
    ],
    "params": [
      {
        "key": "n",
        "label": "n",
        "min": 1,
        "max": 8,
        "step": 1,
        "value": 4
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "n",
        "label": "Pₙ",
        "draggable": true,
        "color": "#1e5c58"
      },
      {
        "paramCurve": 0,
        "t": 1,
        "label": "P₁",
        "draggable": false,
        "hollow": true
      },
      {
        "x": 0,
        "y": 0,
        "label": "O",
        "draggable": false
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "n**3",
          "n*(n+1)*(2*n+1)/6"
        ],
        "label": "OPₙ 斜率 = xₙ/yₙ → 1/3",
        "labelAt": [
          "0.42*n**3",
          "0.58*n*(n+1)*(2*n+1)/6"
        ],
        "arrow": false,
        "color": "#285586",
        "width": 1.8
      },
      {
        "from": [
          "n**3",
          "n*(n+1)*(2*n+1)/6"
        ],
        "to": [
          "(n+1)**3",
          "(n+1)*(n+2)*(2*n+3)/6"
        ],
        "label": "割线斜率 → 1/3",
        "labelAt": [
          "(n+0.5)**3",
          "(n+0.5)**3/3 + 22"
        ],
        "arrow": false,
        "color": "#9a3f2d",
        "dash": true,
        "width": 1.8
      }
    ],
    "texts": [
      {
        "at": [
          430,
          290
        ],
        "text": "OPₙ 斜率与割线斜率都趋于 1/3",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-函数的连续性与间断点",
    "xRange": [
      -2,
      3
    ],
    "yRange": [
      -8,
      8
    ],
    "curves": [
      {
        "expr": "1/(x-1)",
        "label": "y = 1/(x−1)",
        "color": "#1e5c58"
      }
    ],
    "vlines": [
      {
        "x": 1,
        "label": "x = 1",
        "color": "#9a3f2d"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "p",
        "label": "P",
        "draggable": true,
        "color": "#1e5c58"
      }
    ],
    "caption": "x=1 处函数无定义，x→1 时函数值趋向无穷，属于第二类间断点；图像以直线 x=1 为铅直渐近线。",
    "params": [
      {
        "key": "p",
        "label": "P 的横坐标",
        "min": -2,
        "max": 2.9,
        "value": 0,
        "step": 0.05
      }
    ]
  },
  {
    "id": "2026-12-17-零点定理及其应用",
    "xRange": [
      -2,
      1.5
    ],
    "yRange": [
      -2.5,
      3.5
    ],
    "curves": [
      {
        "expr": "exp(x)+x-2",
        "label": "f(x) = eˣ + x − 2",
        "color": "#1e5c58"
      }
    ],
    "hlines": [
      {
        "y": 0,
        "label": "y = 0",
        "color": "#6b7473"
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 1.1,
        "label": "P",
        "draggable": true
      }
    ],
    "caption": "f(0)=−1<0，f(1)=e−1>0，零点定理说明 (0,1) 内存在零点；拖动 P 点观察函数值正负的变化。"
  },
  {
    "id": "2026-12-17-函数的三种渐近线",
    "xRange": [
      -6,
      6
    ],
    "yRange": [
      -8,
      8
    ],
    "caption": "以 y=(x²+1)/x=x+1/x 为例：x→0 时 y→∞，x=0 是铅直渐近线；x→∞ 时 y−x=1/x→0，y=x 是斜渐近线；因 y→∞，此例没有水平渐近线。拖动 P 点观察。",
    "curves": [
      {
        "expr": "(x**2+1)/x",
        "label": "y = (x²+1)/x = x + 1/x",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "x",
        "label": "斜渐近线 y = x",
        "color": "#9a3f2d",
        "dash": true,
        "width": 1.8
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 2.6,
        "label": "P",
        "draggable": true,
        "color": "#1e5c58"
      }
    ],
    "vlines": [
      {
        "x": 0,
        "label": "铅直渐近线 x = 0",
        "color": "#b07d2b"
      }
    ],
    "texts": [
      {
        "at": [
          2.6,
          6.6
        ],
        "text": "x→∞ 时 y−x=1/x→0",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -4.4,
          -6.8
        ],
        "text": "x→0 时 y→∞",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-导数的概念与几何意义",
    "xRange": [
      -2.5,
      2.5
    ],
    "yRange": [
      -1,
      7
    ],
    "params": [
      {
        "key": "x0",
        "label": "切点 x0",
        "min": -1.8,
        "max": 1.8,
        "value": 1.2,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "x**2",
        "label": "y = x²",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#1e5c58"
      }
    ],
    "texts": [
      {
        "at": [
          -2.2,
          6.2
        ],
        "text": "切线斜率 = f′(x0) = 2x0",
        "anchor": "left",
        "size": 11,
        "color": "#3d4a4e"
      }
    ],
    "caption": "曲线上 P 点处切线的斜率就是 f′(x)=2x；拖动 P 点或下方滑块 x0，观察切线随位置的变化。"
  },
  {
    "id": "2026-12-17-可导与连续",
    "xRange": [
      -3,
      3
    ],
    "yRange": [
      -1,
      9.5
    ],
    "params": [
      {
        "key": "x0",
        "label": "光滑曲线切点 x0",
        "min": -2.4,
        "max": 2.4,
        "value": 1.6,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "x**2",
        "label": "y = x²（可导）",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "abs(x)",
        "label": "y = |x|（x=0 处尖点）",
        "color": "#9a3f2d",
        "dash": true,
        "width": 2.0
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#1e5c58"
      },
      {
        "curve": 1,
        "x": 0,
        "label": "x=0 连续但不可导",
        "draggable": false,
        "hollow": true,
        "color": "#9a3f2d"
      }
    ],
    "texts": [
      {
        "at": [
          -2.7,
          8.6
        ],
        "text": "y=x²：处处可导、切线随 P 移动",
        "anchor": "left",
        "size": 11,
        "color": "#3d4a4e"
      },
      {
        "at": [
          1.3,
          2.6
        ],
        "text": "y=|x|：x=0 处有尖点",
        "anchor": "left",
        "size": 11,
        "color": "#9a3f2d"
      }
    ],
    "caption": "可导必连续；y=|x| 在 x=0 连续但不可导（图像出现尖点），而 y=x² 处处可导。拖动 P 或滑块 x0 观察光滑曲线的切线斜率。"
  },
  {
    "id": "2026-12-17-求导公式",
    "xRange": [
      -6.5,
      6.5
    ],
    "yRange": [
      -1.5,
      1.5
    ],
    "params": [
      {
        "key": "x0",
        "label": "切点 x0",
        "min": -6.0,
        "max": 6.0,
        "value": 1.0,
        "step": 0.1
      }
    ],
    "curves": [
      {
        "expr": "sin(x)",
        "label": "y = sin x",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "cos(x)",
        "label": "y′ = cos x",
        "color": "#9a3f2d",
        "dash": true,
        "width": 2.0
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#1e5c58"
      }
    ],
    "caption": "sin x 的导数是 cos x：P 点处切线斜率（即 sin x 的导数）恰好等于该位置 cos x 的函数值。拖动 P 点或下方滑块 x0 验证。"
  },
  {
    "id": "2026-12-17-导数运算法则",
    "xRange": [
      -4,
      4
    ],
    "yRange": [
      -8,
      8
    ],
    "curves": [
      {
        "expr": "(a*x+1)*sin(x)",
        "label": "y = (a x + 1) sin x",
        "color": "#1e5c58"
      }
    ],
    "params": [
      {
        "key": "a",
        "label": "a",
        "min": -1.5,
        "max": 1.5,
        "step": 0.05,
        "value": 0.6
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 1.2,
        "label": "P",
        "draggable": true,
        "tangent": true
      }
    ],
    "caption": "乘积函数 y=(a x+1) sin x：拖动参数 a 改变函数，拖动 P 点观察切线斜率的变化。"
  },
  {
    "id": "2026-12-17-复合函数求导",
    "xRange": [
      -1.6,
      1.6
    ],
    "yRange": [
      -0.5,
      7
    ],
    "params": [
      {
        "key": "x0",
        "label": "切点 x0",
        "min": -1.4,
        "max": 1.4,
        "value": 0.8,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "exp(x**2)",
        "label": "y = e^(x²)",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#1e5c58"
      }
    ],
    "caption": "y=e^(x²) 由 y=e^u 与 u=x² 复合而成，链式法则得 f′(x)=2x e^(x²)。拖动 P 点或下方滑块 x0 观察切线斜率。"
  },
  {
    "id": "2026-12-17-高阶导数",
    "xRange": [
      -1.7,
      1.7
    ],
    "yRange": [
      -5,
      9
    ],
    "params": [
      {
        "key": "x0",
        "label": "切点 x0",
        "min": -1.5,
        "max": 1.5,
        "value": 0.8,
        "step": 0.05
      }
    ],
    "caption": "y=x³ 的一阶导 y′=3x² 在 x<0 时递减、x>0 时递增，对应 y″=6x 由负变正；x=0 处凹凸性改变，是拐点。拖动 P 点或滑块 x0 观察切线斜率的变化。",
    "curves": [
      {
        "expr": "x**3",
        "label": "y = x³",
        "color": "#1e5c58",
        "dash": false,
        "width": 2.6
      },
      {
        "expr": "3*x**2",
        "label": "y′ = 3x²",
        "color": "#9a3f2d",
        "dash": true,
        "width": 2.0
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#1e5c58"
      },
      {
        "curve": 0,
        "x": 0,
        "label": "拐点 (0,0)",
        "draggable": false,
        "hollow": true,
        "color": "#b07d2b"
      }
    ]
  },
  {
    "id": "2026-12-17-莱布尼茨公式",
    "xRange": [
      -3,
      1
    ],
    "yRange": [
      -4,
      40
    ],
    "params": [
      {
        "key": "n",
        "label": "阶数 n",
        "min": 1,
        "max": 3,
        "value": 2,
        "step": 1
      },
      {
        "key": "x0",
        "label": "切点 x0",
        "min": -2.5,
        "max": 0.5,
        "value": 0.3,
        "step": 0.05
      }
    ],
    "caption": "取 u=eˣ、v=x²：v 从三阶导起恒为 0，所以莱布尼茨和式只剩 k=0,1,2 三项。拖动滑块 n 比较 y=x²eˣ 与它的 n 阶导曲线，拖动 P 或滑块 x0 观察切线。",
    "curves": [
      {
        "expr": "x**2*exp(x)",
        "label": "y = x²eˣ",
        "color": "#1e5c58",
        "dash": false,
        "width": 2.6
      },
      {
        "expr": "exp(x)*(x**2+2*n*x+n*(n-1))",
        "label": "y⁽ⁿ⁾（莱布尼茨公式）",
        "color": "#9a3f2d",
        "dash": true,
        "width": 2.0
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#1e5c58"
      }
    ],
    "texts": [
      {
        "at": [
          -1.3,
          35
        ],
        "text": "u=eˣ 各阶导仍是 eˣ；v=x² 的 k≥3 阶导为 0，只留前三项",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-参数方程求导",
    "xRange": [
      -0.5,
      6.5
    ],
    "yRange": [
      -2.2,
      2.6
    ],
    "caption": "把参数 t 看作时间：x=2t、y=2t−t² 是抛体轨迹，dx/dt 与 dy/dt 是横、纵速度；轨迹切线斜率 dy/dx=(dy/dt)/(dx/dt)。拖动 P 看速度三角形随之变化。",
    "params": [
      {
        "key": "t0",
        "label": "参数 t",
        "min": 0,
        "max": 2,
        "value": 0.7,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "2*t",
        "yExpr": "2*t-t**2",
        "tRange": [
          0,
          2
        ],
        "label": "x=2t, y=2t−t²",
        "color": "#1e5c58",
        "samples": 240
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P",
        "draggable": true,
        "color": "#1e5c58"
      },
      {
        "x": 2,
        "y": 1,
        "label": "顶点 dy/dt=0",
        "draggable": false,
        "hollow": true,
        "color": "#b07d2b"
      }
    ],
    "segments": [
      {
        "from": [
          "2*t0",
          "2*t0-t0**2"
        ],
        "to": [
          "2*t0+2",
          "2*t0-t0**2"
        ],
        "label": "dx/dt = 2",
        "labelAt": [
          "2*t0+1",
          "2*t0-t0**2-0.18"
        ],
        "arrow": true,
        "dash": false,
        "color": "#285586",
        "width": 1.8
      },
      {
        "from": [
          "2*t0+2",
          "2*t0-t0**2"
        ],
        "to": [
          "2*t0+2",
          "2*t0-t0**2+2-2*t0"
        ],
        "label": "dy/dt = 2−2t",
        "labelAt": [
          "2*t0+2.3",
          "2*t0-t0**2+(2-2*t0)/2"
        ],
        "arrow": true,
        "dash": false,
        "color": "#285586",
        "width": 1.8
      },
      {
        "from": [
          "2*t0",
          "2*t0-t0**2"
        ],
        "to": [
          "2*t0+2",
          "2*t0-t0**2+2-2*t0"
        ],
        "label": "切线",
        "labelAt": [
          "2*t0+1",
          "2*t0-t0**2+(2-2*t0)/2-0.18"
        ],
        "arrow": false,
        "dash": true,
        "color": "#9a3f2d",
        "width": 1.8
      }
    ]
  },
  {
    "id": "2026-12-17-对数求导法与幂指函数求导",
    "xRange": [
      0,
      2.2
    ],
    "yRange": [
      -0.2,
      6
    ],
    "params": [
      {
        "key": "x0",
        "label": "切点 x0",
        "min": 0.1,
        "max": 2.1,
        "value": 1.5,
        "step": 0.05
      }
    ],
    "caption": "y=xˣ 的最低点在 x=1/e，此处 ln x+1=0、切线水平；与幂函数 x²、指数函数 2ˣ 对比可见底数和指数都在变。拖动 P 或滑块 x0 观察切线斜率 y′=xˣ(ln x+1) 的符号。",
    "curves": [
      {
        "expr": "x**x",
        "label": "y = xˣ",
        "color": "#1e5c58",
        "dash": false,
        "width": 2.6
      },
      {
        "expr": "x**2",
        "label": "y = x²（幂函数）",
        "color": "#285586",
        "dash": true,
        "width": 1.8
      },
      {
        "expr": "2**x",
        "label": "y = 2ˣ（指数函数）",
        "color": "#b07d2b",
        "dash": true,
        "width": 1.8
      }
    ],
    "vlines": [
      {
        "x": 0.3679,
        "label": "x = 1/e",
        "color": "#9a3f2d"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#1e5c58"
      },
      {
        "curve": 0,
        "x": 0.3679,
        "label": "切线水平",
        "draggable": false,
        "hollow": true,
        "color": "#9a3f2d"
      }
    ]
  },
  {
    "id": "2026-12-17-微分的概念",
    "xRange": [
      0,
      2.3
    ],
    "yRange": [
      -0.5,
      5.5
    ],
    "caption": "M→N 的纵坐标增量 Δy 是曲线上升量；切线到 N′ 的上升量是 dy=f′(x0)Δx。Δx 越小时阴影与缝隙 Δy−dy 越小，即 Δy=dy+o(Δx)，这就是以直代曲。拖动 M、N 改变切点与步长。",
    "params": [
      {
        "key": "x0",
        "label": "切点 x0",
        "min": 0,
        "max": 1,
        "value": 0.6,
        "step": 0.05
      },
      {
        "key": "x1",
        "label": "x0+Δx",
        "min": 1,
        "max": 2.2,
        "value": 1.4,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "x**2",
        "label": "y = f(x) = x²",
        "color": "#1e5c58",
        "dash": false,
        "width": 2.6
      },
      {
        "expr": "2*x0*x - x0**2",
        "label": "切线 y = f(x0)+f′(x0)(x−x0)",
        "color": "#9a3f2d",
        "dash": true,
        "width": 1.8
      }
    ],
    "areas": [
      {
        "upper": "x**2",
        "lower": "2*x0*x - x0**2",
        "from": "x0",
        "to": "x1",
        "label": "Δy−dy",
        "color": "#b07d2b"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "M",
        "draggable": true,
        "color": "#1e5c58"
      },
      {
        "curve": 0,
        "xParam": "x1",
        "label": "N",
        "draggable": true,
        "color": "#1e5c58"
      },
      {
        "curve": 1,
        "xParam": "x1",
        "label": "N′",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          "x1",
          "2*x0*x1-x0**2"
        ],
        "to": [
          "x1",
          "x1**2"
        ],
        "label": "Δy−dy",
        "labelAt": [
          "x1+0.12",
          "(x1**2+2*x0*x1-x0**2)/2"
        ],
        "arrow": false,
        "dash": true,
        "color": "#b07d2b",
        "width": 1.6
      },
      {
        "from": [
          "x0",
          "0"
        ],
        "to": [
          "x1",
          "0"
        ],
        "label": "Δx",
        "labelAt": [
          "(x0+x1)/2",
          "-0.2"
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.4
      }
    ]
  },
  {
    "id": "2026-12-17-微分公式",
    "xRange": [
      0.2,
      2.6
    ],
    "yRange": [
      -1.8,
      2.4
    ],
    "caption": "d(ln x)=dx/x：P 点切线斜率 1/x0 正是微分系数；dy=f′(x0)Δx 是切线上升量。拖动 P 移动切点、拖动 N 改变步长，观察 ln x 与切线的缝隙 dy−Δy 越来越小。",
    "params": [
      {
        "key": "x0",
        "label": "切点 x0",
        "min": 0.7,
        "max": 1.4,
        "value": 1,
        "step": 0.05
      },
      {
        "key": "x1",
        "label": "x0+Δx",
        "min": 1.4,
        "max": 2.4,
        "value": 2,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "log(x)",
        "label": "y = ln x",
        "color": "#1e5c58",
        "dash": false,
        "width": 2.6
      },
      {
        "expr": "log(x0) + (x - x0)/x0",
        "label": "切线 y = ln x0 + (x−x0)/x0",
        "color": "#9a3f2d",
        "dash": true,
        "width": 1.8
      }
    ],
    "areas": [
      {
        "upper": "log(x0) + (x - x0)/x0",
        "lower": "log(x)",
        "from": "x0",
        "to": "x1",
        "label": "dy−Δy",
        "color": "#b07d2b"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P",
        "draggable": true,
        "color": "#1e5c58"
      },
      {
        "curve": 0,
        "xParam": "x1",
        "label": "N",
        "draggable": true,
        "color": "#1e5c58"
      },
      {
        "curve": 1,
        "xParam": "x1",
        "label": "N′",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          "x1",
          "log(x0) + (x1 - x0)/x0"
        ],
        "to": [
          "x1",
          "log(x1)"
        ],
        "label": "dy−Δy",
        "labelAt": [
          "x1+0.1",
          "(log(x1)+log(x0)+(x1-x0)/x0)/2"
        ],
        "arrow": false,
        "dash": true,
        "color": "#b07d2b",
        "width": 1.6
      }
    ],
    "texts": [
      {
        "at": [
          1.2,
          2.1
        ],
        "text": "切线斜率 = 1/x0 = f′(x0)",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-微分运算法则",
    "xRange": [
      -3.5,
      3.5
    ],
    "yRange": [
      -3.5,
      3.5
    ],
    "params": [
      {
        "key": "x0",
        "label": "切点 x0",
        "min": -2.5,
        "max": 2.5,
        "value": 1.0,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "sin(x)",
        "label": "v = sin x",
        "color": "#285586",
        "dash": true,
        "width": 1.8
      },
      {
        "expr": "x",
        "label": "u = x",
        "color": "#b07d2b",
        "dash": true,
        "width": 1.8
      },
      {
        "expr": "x*sin(x)",
        "label": "w = uv = x sin x",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "points": [
      {
        "curve": 2,
        "xParam": "x0",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#1e5c58"
      }
    ],
    "texts": [
      {
        "at": [
          -3.2,
          3.1
        ],
        "text": "(uv)′ = u′v + uv′ = sin x + x cos x",
        "anchor": "left",
        "size": 11,
        "color": "#3d4a4e"
      }
    ],
    "caption": "乘积的导数：(uv)′=u′v+uv′。图中同时画出 u=x、v=sin x 与乘积 w=x sin x；拖动 P 或滑块 x0，观察 w 的切线斜率正好等于 u′v+uv′。"
  },
  {
    "id": "2026-12-17-微分形式的不变性",
    "xRange": [
      -0.2,
      2.8
    ],
    "yRange": [
      -1.6,
      1.6
    ],
    "caption": "令 u=kx（中间变量），y=sin u 的微分仍是 dy=f′(u)du；图上 dy/dx=k·cos u=f′(u)·k，而 du=k dx。拖动 P 改切点，拖动 k 拉伸/压缩横轴刻度（k=2 时 du=2dx）。",
    "params": [
      {
        "key": "k",
        "label": "伸缩比例 k",
        "min": 0.5,
        "max": 2,
        "value": 1,
        "step": 0.1
      },
      {
        "key": "t0",
        "label": "切点 t0",
        "min": 0,
        "max": 2.4,
        "value": 1,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "sin(k*x)",
        "label": "y = sin u，u = kx",
        "color": "#1e5c58",
        "dash": false,
        "width": 2.6
      },
      {
        "expr": "sin(k*t0)+k*cos(k*t0)*(x-t0)",
        "label": "切线：斜率 = k cos(k t0)",
        "color": "#9a3f2d",
        "dash": true,
        "width": 1.8
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "t0",
        "label": "P",
        "draggable": true,
        "color": "#1e5c58"
      }
    ],
    "segments": [
      {
        "from": [
          "t0",
          "sin(k*t0)"
        ],
        "to": [
          "t0+0.4",
          "sin(k*t0)"
        ],
        "label": "dx",
        "labelAt": [
          "t0+0.2",
          "sin(k*t0)-0.15"
        ],
        "arrow": true,
        "dash": false,
        "color": "#285586",
        "width": 1.8
      },
      {
        "from": [
          "t0+0.4",
          "sin(k*t0)"
        ],
        "to": [
          "t0+0.4",
          "sin(k*t0)+0.4*k*cos(k*t0)"
        ],
        "label": "dy",
        "labelAt": [
          "t0+0.55",
          "sin(k*t0)+0.2*k*cos(k*t0)"
        ],
        "arrow": true,
        "dash": false,
        "color": "#285586",
        "width": 1.8
      },
      {
        "from": [
          "t0",
          "sin(k*t0)"
        ],
        "to": [
          "t0+0.4",
          "sin(k*t0)+0.4*k*cos(k*t0)"
        ],
        "label": "切线方向",
        "labelAt": [
          "t0+0.2",
          "sin(k*t0)+0.2*k*cos(k*t0)+0.14"
        ],
        "arrow": false,
        "dash": true,
        "color": "#9a3f2d",
        "width": 1.6
      }
    ],
    "texts": [
      {
        "at": [
          1.3,
          1.35
        ],
        "text": "u = kx，du = k dx：dy = f′(u) du 形式不变",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-微分近似计算",
    "xRange": [
      -0.9,
      3
    ],
    "yRange": [
      -0.5,
      2.6
    ],
    "params": [
      {
        "key": "x0",
        "label": "比较点 x0",
        "min": -0.5,
        "max": 2.5,
        "value": 1.2,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "sqrt(1+x)",
        "label": "y = √(1+x)",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "1 + x/2",
        "label": "切线近似 y = 1 + x/2",
        "color": "#9a3f2d",
        "dash": true,
        "width": 1.8
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P",
        "draggable": true,
        "color": "#1e5c58"
      }
    ],
    "caption": "在 x=0 附近，√(1+x) ≈ 1 + x/2（即用切线代替曲线）；拖动 P 点或下方滑块 x0 比较曲线与直线的误差。"
  },
  {
    "id": "2026-12-17-罗尔定理",
    "xRange": [
      -0.5,
      2.5
    ],
    "yRange": [
      -1.6,
      1.4
    ],
    "caption": "f(x)=x²−2x 在 [0,2] 上连续可导且 f(0)=f(2)=0；曲线先降后升，顶点 x=1 处切线水平，即 f′(1)=0，这就是罗尔定理保证的水平切线。拖动 P 观察切线斜率由负变正。",
    "curves": [
      {
        "expr": "x**2 - 2*x",
        "label": "f(x) = x² − 2x",
        "color": "#1e5c58",
        "dash": false,
        "width": 2.6
      }
    ],
    "vlines": [
      {
        "x": 1,
        "label": "ξ = 1",
        "color": "#b07d2b"
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 0.4,
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#1e5c58"
      },
      {
        "x": 0,
        "y": 0,
        "label": "A(0,0)",
        "draggable": false,
        "color": "#285586"
      },
      {
        "x": 2,
        "y": 0,
        "label": "B(2,0)",
        "draggable": false,
        "color": "#285586"
      },
      {
        "curve": 0,
        "x": 1,
        "label": "C(1,−1) 切线水平",
        "draggable": false,
        "hollow": true,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          2,
          0
        ],
        "label": "f(0)=f(2)",
        "labelAt": [
          1,
          0.18
        ],
        "arrow": false,
        "dash": true,
        "color": "#6b7473",
        "width": 1.4
      }
    ]
  },
  {
    "id": "2026-12-17-拉格朗日中值定理",
    "xRange": [
      -2.2,
      2.2
    ],
    "yRange": [
      -0.5,
      5.2
    ],
    "caption": "拉格朗日中值定理：割线 AB 的斜率 [f(b)−f(a)]/(b−a)=a+b，曲线上总有一点 C(ξ,f(ξ)) 的切线与之平行，ξ=(a+b)/2。拖动 A、B 改变区间，切线始终与割线平行。",
    "params": [
      {
        "key": "a",
        "label": "左端点 a",
        "min": -2,
        "max": -0.1,
        "value": -0.8,
        "step": 0.05
      },
      {
        "key": "b",
        "label": "右端点 b",
        "min": 0.2,
        "max": 2,
        "value": 1.5,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "x**2",
        "label": "f(x) = x²",
        "color": "#1e5c58",
        "dash": false,
        "width": 2.6
      },
      {
        "expr": "(a+b)*x - ((a+b)/2)**2",
        "label": "切线（与割线平行）",
        "color": "#9a3f2d",
        "dash": true,
        "width": 1.8
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "a",
        "label": "A",
        "draggable": true,
        "color": "#285586"
      },
      {
        "curve": 0,
        "xParam": "b",
        "label": "B",
        "draggable": true,
        "color": "#285586"
      }
    ],
    "segments": [
      {
        "from": [
          "a",
          "a**2"
        ],
        "to": [
          "b",
          "b**2"
        ],
        "label": "割线 AB",
        "labelAt": [
          "(a+b)/2",
          "(a**2+b**2)/2+0.2"
        ],
        "arrow": false,
        "dash": false,
        "color": "#285586",
        "width": 1.8
      }
    ],
    "circles": [
      {
        "center": [
          "(a+b)/2",
          "((a+b)/2)**2"
        ],
        "r": 0.07,
        "label": "C(ξ,f(ξ))",
        "labelAt": [
          "(a+b)/2+0.35",
          "((a+b)/2)**2+0.32"
        ],
        "color": "#b07d2b",
        "fill": true,
        "fillOpacity": 0.9,
        "dash": false,
        "width": 1.5
      }
    ],
    "texts": [
      {
        "at": [
          -0.1,
          4.8
        ],
        "text": "切线 ∥ 割线：f′(ξ) = (f(b)−f(a))/(b−a)",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-柯西中值定理",
    "xRange": [
      0.2,
      8.6
    ],
    "yRange": [
      0.2,
      4.6
    ],
    "caption": "参数曲线 (g(t),f(t))=(t³,t²)：弦 P₁P₂ 的斜率 Δf/Δg=3/7；当 ξ=14/9 时切线斜率 f′(ξ)/g′(ξ)=2/(3ξ)=3/7，切线平行于弦。拖动 P 沿曲线移动，到 ξ≈1.556 时两线平行。",
    "params": [
      {
        "key": "t0",
        "label": "切点参数 t",
        "min": 1,
        "max": 1.8,
        "value": 1.5556,
        "step": 0.01
      }
    ],
    "paramCurves": [
      {
        "xExpr": "t**3",
        "yExpr": "t**2",
        "tRange": [
          1,
          2
        ],
        "label": "(g(t),f(t)) = (t³,t²)",
        "color": "#1e5c58",
        "samples": 240
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P",
        "draggable": true,
        "color": "#1e5c58"
      },
      {
        "x": 1,
        "y": 1,
        "label": "P₁",
        "draggable": false,
        "color": "#285586"
      },
      {
        "x": 8,
        "y": 4,
        "label": "P₂",
        "draggable": false,
        "color": "#285586"
      }
    ],
    "segments": [
      {
        "from": [
          1,
          1
        ],
        "to": [
          8,
          4
        ],
        "label": "弦：斜率 = Δf/Δg = 3/7",
        "labelAt": [
          2.3,
          1.05
        ],
        "arrow": false,
        "dash": false,
        "color": "#285586",
        "width": 1.8
      },
      {
        "from": [
          "t0**3 - 0.25*3*t0**2",
          "t0**2 - 0.25*2*t0"
        ],
        "to": [
          "t0**3 + 0.25*3*t0**2",
          "t0**2 + 0.25*2*t0"
        ],
        "label": "切线：斜率 = f′(t0)/g′(t0)",
        "labelAt": [
          "t0**3 + 0.25*3*t0**2",
          "t0**2 + 0.25*2*t0 + 0.2"
        ],
        "arrow": false,
        "dash": true,
        "color": "#9a3f2d",
        "width": 1.8
      }
    ],
    "texts": [
      {
        "at": [
          4.3,
          0.55
        ],
        "text": "柯西中值定理：f′(ξ)/g′(ξ) = Δf/Δg",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-函数的单调性与单调区间",
    "xRange": [
      -2.5,
      2.5
    ],
    "yRange": [
      -5,
      5
    ],
    "curves": [
      {
        "expr": "x**3 - 3*x",
        "label": "y = x³ − 3x",
        "color": "#1e5c58"
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 0.4,
        "label": "P",
        "draggable": true,
        "tangent": true
      }
    ],
    "vlines": [
      {
        "x": -1,
        "label": "x=-1",
        "color": "#b07d2b"
      },
      {
        "x": 1,
        "label": "x=1",
        "color": "#b07d2b"
      }
    ],
    "caption": "f′(x)=3x²−3：在 (−1,1) 上 f′(x)<0，曲线下降；在两侧 f′(x)>0，曲线上升。拖动 P 点观察切线斜率正负。"
  },
  {
    "id": "2026-12-17-函数的极值与判定",
    "xRange": [
      -1.5,
      3.5
    ],
    "yRange": [
      -4,
      3
    ],
    "curves": [
      {
        "expr": "x**3 - 3*x**2 + 1",
        "label": "f(x) = x³ − 3x² + 1",
        "color": "#1e5c58"
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 0,
        "label": "极大值",
        "draggable": false
      },
      {
        "curve": 0,
        "x": 2,
        "label": "极小值",
        "draggable": false
      },
      {
        "curve": 0,
        "x": 1.2,
        "label": "P",
        "draggable": true,
        "tangent": true
      }
    ],
    "caption": "f′(x)=3x(x−2)：x=0 处取得极大值 f(0)=1，x=2 处取得极小值 f(2)=−3；拖动 P 点看切线斜率。"
  },
  {
    "id": "2026-12-17-曲线的凹凸性与拐点",
    "xRange": [
      -1.5,
      3.5
    ],
    "yRange": [
      -4,
      3
    ],
    "curves": [
      {
        "expr": "x**3 - 3*x**2 + 1",
        "label": "f(x) = x³ − 3x² + 1",
        "color": "#1e5c58"
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 1,
        "label": "拐点",
        "draggable": false,
        "hollow": true
      },
      {
        "curve": 0,
        "x": 0.4,
        "label": "P",
        "draggable": true,
        "tangent": true
      }
    ],
    "caption": "f″(x)=6x−6：x<1 时 f″<0，曲线为凸；x>1 时 f″>0，曲线为凹；x=1 处发生凹凸性改变，是拐点。拖动 P 点观察切线斜率变化。"
  },
  {
    "id": "2026-12-17-闭区间上的最值与最值应用",
    "xRange": [
      0,
      5.2
    ],
    "yRange": [
      -2,
      9
    ],
    "curves": [
      {
        "expr": "x**2 - 4*x + 3",
        "label": "f(x) = x² − 4x + 3",
        "color": "#1e5c58"
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 2,
        "label": "最小值",
        "draggable": false,
        "hollow": true
      },
      {
        "curve": 0,
        "x": 5,
        "label": "最大值",
        "draggable": false
      },
      {
        "curve": 0,
        "x": 1.2,
        "label": "P",
        "draggable": true,
        "tangent": true
      }
    ],
    "caption": "在闭区间 [0,5] 上比较驻点与端点函数值：x=2 处取最小值 −1，x=5 处取最大值 8。拖动 P 点看切线。"
  },
  {
    "id": "2026-12-17-函数的渐近线",
    "xRange": [
      -4,
      4
    ],
    "yRange": [
      -8,
      10
    ],
    "curves": [
      {
        "expr": "(x**2+1)/(x-1)",
        "label": "y = (x²+1)/(x−1)",
        "color": "#1e5c58"
      },
      {
        "expr": "x+1",
        "label": "斜渐近线 y = x + 1",
        "color": "#9a3f2d",
        "dash": true
      }
    ],
    "vlines": [
      {
        "x": 1,
        "label": "铅直渐近线 x = 1",
        "color": "#b07d2b"
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 2.6,
        "label": "P",
        "draggable": true
      }
    ],
    "caption": "x→±∞ 时曲线趋近斜渐近线 y=x+1；x→1 时曲线趋近无穷，以 x=1 为铅直渐近线。拖动 P 点观察。"
  },
  {
    "id": "2026-12-17-利用导数证明不等式",
    "xRange": [
      -0.9,
      4
    ],
    "yRange": [
      -3,
      4.5
    ],
    "curves": [
      {
        "expr": "log(1+x)",
        "label": "y = ln(1+x)",
        "color": "#1e5c58"
      },
      {
        "expr": "x",
        "label": "y = x",
        "color": "#9a3f2d",
        "dash": true
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 1.2,
        "label": "P",
        "draggable": true
      }
    ],
    "caption": "x>0 时 ln(1+x) < x：曲线 y=ln(1+x) 始终位于直线 y=x 下方（x=0 处相切）。拖动 P 点比较两条曲线的高度。"
  },
  {
    "id": "2026-12-17-不定积分必背公式",
    "xRange": [
      -2.4,
      2.4
    ],
    "yRange": [
      -3,
      9.5
    ],
    "params": [
      {
        "key": "C",
        "label": "常数 C",
        "min": -1.5,
        "max": 1.5,
        "value": 0,
        "step": 0.1
      },
      {
        "key": "x0",
        "label": "切点 x0",
        "min": -2.0,
        "max": 2.0,
        "value": 1.2,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "x**2 + C",
        "label": "y = x² + C",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "x**2 + C - 1.8",
        "label": "平移 C−1.8",
        "color": "#6b7473",
        "dash": true,
        "width": 1.6
      },
      {
        "expr": "x**2 + C + 1.8",
        "label": "平移 C+1.8",
        "color": "#6b7473",
        "dash": true,
        "width": 1.6
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#1e5c58"
      }
    ],
    "texts": [
      {
        "at": [
          -2.2,
          8.8
        ],
        "text": "∫ 2x dx = x² + C：原函数族",
        "anchor": "left",
        "size": 12,
        "color": "#3d4a4e"
      }
    ],
    "caption": "不定积分表示一整族原函数：∫2x dx=x²+C。拖动 C 让曲线族上下平移，拖动 P 或滑块 x0 观察切线斜率恰为 2x（被积函数）。"
  },
  {
    "id": "2026-12-17-不定积分核心方法",
    "xRange": [
      0,
      1.25
    ],
    "yRange": [
      -0.6,
      5.8
    ],
    "curves": [
      {
        "expr": "x*exp(x**2)",
        "label": "y = x e^(x²)（被积函数）",
        "color": "#1e5c58"
      },
      {
        "expr": "exp(x**2)",
        "label": "y = e^(x²)（换元后 u=x²）",
        "color": "#285586",
        "width": 2.2
      }
    ],
    "params": [
      {
        "key": "b",
        "label": "上限 b",
        "min": 0,
        "max": 1.15,
        "step": 0.05,
        "value": 1
      }
    ],
    "areas": [
      {
        "upper": "x*exp(x**2)",
        "lower": "0",
        "from": 0,
        "to": "b",
        "label": "∫₀ᵇ x e^(x²) dx",
        "color": "#9a3f2d"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "b",
        "label": "P",
        "draggable": true
      }
    ],
    "texts": [
      {
        "at": [
          0.62,
          4.6
        ],
        "text": "u=x²，du=2x dx，x dx=½du",
        "anchor": "left",
        "size": 12,
        "color": "#3d4a4e"
      }
    ],
    "caption": "凑微分是换一把尺子量面积：令 u=x²，则 du=2x dx，x dx=½du，阴影面积 ∫₀ᵇ x e^(x²)dx = ½(e^(b²)−1)。拖动 P 改变 b，观察 y=e^(x²) 越往右越陡、x 轴窄条被拉直成 e^u。"
  },
  {
    "id": "2026-12-17-第二类换元积分法",
    "xRange": [
      -1.3,
      1.3
    ],
    "yRange": [
      -0.3,
      1.45
    ],
    "paramCurves": [
      {
        "xExpr": "sin(t)",
        "yExpr": "cos(t)",
        "tRange": [
          -1.5708,
          1.5708
        ],
        "label": "上半圆 x=sin t, y=cos t",
        "color": "#1e5c58",
        "samples": 300
      }
    ],
    "params": [
      {
        "key": "t0",
        "label": "参数 t",
        "min": -1.4,
        "max": 1.4,
        "step": 0.05,
        "value": 0.7
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "polygons": [
      {
        "points": [
          [
            0,
            0
          ],
          [
            "sin(t0)",
            0
          ],
          [
            "sin(t0)",
            "cos(t0)"
          ]
        ],
        "color": "#285586",
        "fillOpacity": 0.12,
        "strokeOpacity": 0.0
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "sin(t0)",
          "cos(t0)"
        ],
        "label": "1",
        "labelAt": [
          "0.58*sin(t0)",
          "0.58*cos(t0)"
        ],
        "color": "#285586",
        "width": 1.8
      },
      {
        "from": [
          "sin(t0)",
          "cos(t0)"
        ],
        "to": [
          "sin(t0)",
          0
        ],
        "label": "cos t",
        "labelAt": [
          "sin(t0)+0.16",
          "0.5*cos(t0)"
        ],
        "color": "#9a3f2d",
        "width": 1.8
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "sin(t0)",
          0
        ],
        "label": "sin t = x",
        "labelAt": [
          "0.5*sin(t0)",
          -0.12
        ],
        "color": "#b07d2b",
        "width": 1.8
      }
    ],
    "texts": [
      {
        "at": [
          -1.18,
          1.25
        ],
        "text": "x = sin t, dx = cos t dt",
        "anchor": "left",
        "size": 12,
        "color": "#3d4a4e"
      }
    ],
    "caption": "令 x=sin t 后 √(1−x²)=cos t，正是单位圆上 P 点的纵坐标，而 dx=cos t dt。拖动 t 改变 P，观察 ∫√(1−x²)dx 化为“圆上纵坐标×水平增量”，在 [−1,1] 上积得半圆面积 π/2。"
  },
  {
    "id": "2026-12-17-分部积分法",
    "xRange": [
      0,
      2.6
    ],
    "yRange": [
      -0.5,
      8.5
    ],
    "params": [
      {
        "key": "u",
        "label": "上限 u",
        "min": 0.5,
        "max": 2.0,
        "value": 1.2,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "exp(x)",
        "label": "v = e^x（v′=e^x）",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "areas": [
      {
        "upper": "exp(x)",
        "lower": "0",
        "from": 0,
        "to": "u",
        "label": "∫ v du",
        "color": "#285586"
      },
      {
        "upper": "exp(u)",
        "lower": "exp(x)",
        "from": 0,
        "to": "u",
        "label": "∫ u dv",
        "color": "#9a3f2d"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "u",
        "label": "P(u, e^u)",
        "draggable": true,
        "tangent": true,
        "color": "#1e5c58"
      }
    ],
    "segments": [
      {
        "from": [
          0,
          "exp(u)"
        ],
        "to": [
          "u",
          "exp(u)"
        ],
        "label": "uv",
        "labelAt": [
          "u/2",
          "exp(u)+0.3"
        ],
        "arrow": false,
        "dash": true,
        "color": "#6b7473",
        "width": 1.4
      },
      {
        "from": [
          "u",
          0
        ],
        "to": [
          "u",
          "exp(u)"
        ],
        "label": "u",
        "labelAt": [
          "u+0.12",
          "exp(u)/2"
        ],
        "arrow": false,
        "dash": true,
        "color": "#6b7473",
        "width": 1.4
      }
    ],
    "texts": [
      {
        "at": [
          0.1,
          8.0
        ],
        "text": "∫ u dv = uv − ∫ v du（矩形面积拆分）",
        "anchor": "left",
        "size": 11,
        "color": "#3d4a4e"
      }
    ],
    "caption": "把 u 看作横坐标、v=e^u 看作高：下方阴影是 ∫v du，上方阴影是 ∫u dv；整个矩形面积 uv=u·e^u，所以 ∫u dv=uv−∫v du。拖动滑块 u 或图中 P 点观察面积变化。"
  },
  {
    "id": "2026-12-17-牛顿-莱布尼茨公式",
    "xRange": [
      0,
      3.2
    ],
    "yRange": [
      -0.5,
      10
    ],
    "curves": [
      {
        "expr": "x**2",
        "label": "y = x²",
        "color": "#1e5c58"
      }
    ],
    "params": [
      {
        "key": "b",
        "label": "上限 b",
        "min": 0,
        "max": 3,
        "step": 0.05,
        "value": 2
      }
    ],
    "areas": [
      {
        "upper": "x**2",
        "lower": "0",
        "from": 0,
        "to": "b",
        "color": "#9a3f2d",
        "label": "S"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "b",
        "label": "P",
        "draggable": true
      }
    ],
    "caption": "F(b)=∫₀ᵇ x² dx = b³/3；拖动 P 点或滑块改变上限 b，阴影面积随之改变。"
  },
  {
    "id": "2026-12-17-定积分换元积分法",
    "xRange": [
      -0.08,
      1.05
    ],
    "yRange": [
      -0.06,
      0.6
    ],
    "curves": [
      {
        "expr": "x*sqrt(1-x**2)",
        "label": "y = x√(1−x²)",
        "color": "#1e5c58"
      }
    ],
    "params": [
      {
        "key": "b",
        "label": "上限 b",
        "min": 0,
        "max": 1,
        "step": 0.02,
        "value": 1
      }
    ],
    "areas": [
      {
        "upper": "x*sqrt(1-x**2)",
        "lower": "0",
        "from": 0,
        "to": "b",
        "label": "∫₀ᵇ x√(1−x²)dx",
        "color": "#9a3f2d"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "b",
        "label": "P",
        "draggable": true
      }
    ],
    "vlines": [
      {
        "x": 0.7071,
        "label": "x = 1/√2",
        "color": "#b07d2b"
      }
    ],
    "texts": [
      {
        "at": [
          0.47,
          0.54
        ],
        "text": "u=1−x²，du=−2x dx，上下限反向",
        "anchor": "left",
        "size": 12,
        "color": "#3d4a4e"
      }
    ],
    "caption": "令 u=1−x²，du=−2x dx：u 在 [0,1] 上由 1 单调减到 0，上下限反向与负号相消。拖动 P 改变 b，观察 y=x√(1−x²) 在 x=1/√2 处取最大值 1/2，b=1 时阴影面积 ∫₀¹ x√(1−x²)dx=1/3。"
  },
  {
    "id": "2026-12-17-定积分分部积分法",
    "xRange": [
      0,
      3.15
    ],
    "yRange": [
      -0.75,
      1.4
    ],
    "curves": [
      {
        "expr": "log(x)",
        "label": "y = ln x",
        "color": "#1e5c58"
      }
    ],
    "params": [
      {
        "key": "b",
        "label": "上限 b",
        "min": 1,
        "max": 2.718,
        "step": 0.01,
        "value": 2.718
      }
    ],
    "areas": [
      {
        "upper": "log(x)",
        "lower": "0",
        "from": 1,
        "to": "b",
        "label": "∫₁ᵇ ln x dx",
        "color": "#9a3f2d"
      },
      {
        "upper": "1",
        "lower": "log(x)",
        "from": 1,
        "to": 2.718,
        "label": "曲线上方 e−2",
        "color": "#285586"
      },
      {
        "upper": "1",
        "lower": "0",
        "from": 0,
        "to": 1,
        "label": "左侧矩形 1",
        "color": "#b07d2b"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "b",
        "label": "P",
        "draggable": true
      }
    ],
    "polygons": [
      {
        "points": [
          [
            0,
            0
          ],
          [
            2.718,
            0
          ],
          [
            2.718,
            1
          ],
          [
            0,
            1
          ]
        ],
        "color": "#6b7473",
        "fillOpacity": 0.0,
        "strokeOpacity": 0.6,
        "dash": true,
        "width": 1.3
      }
    ],
    "vlines": [
      {
        "x": 2.718,
        "label": "x = e",
        "color": "#6b7473"
      }
    ],
    "hlines": [
      {
        "y": 1,
        "label": "y = 1",
        "color": "#6b7473"
      }
    ],
    "caption": "矩形 [0,e]×[0,1] 被 y=ln x 分成两块：曲线下方面积 ∫₁ᵉ ln x dx=1；左侧正方形与曲线上方区域合起来是反函数面积 ∫₀¹ eʸ dy=e−1，两块和等于矩形面积 e。拖动 P 改变上限 b 观察面积变化。"
  },
  {
    "id": "2026-12-17-对称区间上的定积分",
    "xRange": [
      -2.15,
      2.15
    ],
    "yRange": [
      -3.4,
      3.4
    ],
    "curves": [
      {
        "expr": "k*x**3",
        "label": "奇函数 y = k x³",
        "color": "#9a3f2d"
      },
      {
        "expr": "sqrt(max(0, 4-x**2))",
        "label": "偶函数 y = √(4−x²)（上半圆）",
        "color": "#1e5c58"
      }
    ],
    "params": [
      {
        "key": "k",
        "label": "系数 k",
        "min": 0.05,
        "max": 0.3,
        "step": 0.05,
        "value": 0.25
      }
    ],
    "areas": [
      {
        "upper": "k*x**3",
        "lower": "0",
        "from": 0,
        "to": 2,
        "label": "右半正面积",
        "color": "#9a3f2d"
      },
      {
        "upper": "0",
        "lower": "k*x**3",
        "from": -2,
        "to": 0,
        "label": "左半负面积（抵消）",
        "color": "#6b7473"
      },
      {
        "upper": "sqrt(max(0, 4-x**2))",
        "lower": "0",
        "from": -2,
        "to": 2,
        "label": "半圆面积 2π",
        "color": "#285586"
      }
    ],
    "points": [
      {
        "curve": 1,
        "x": 1.2,
        "label": "P",
        "draggable": true
      }
    ],
    "caption": "对称区间上：奇函数 y=kx³ 关于原点对称，左右两侧带符号面积大小相等、符号相反，相消为 0；偶函数 y=√(4−x²) 关于 y 轴对称，总面积等于半圆面积 2π。拖动 k 观察奇函数图像与抵消关系。"
  },
  {
    "id": "2026-12-17-点火公式（华里士公式）",
    "xRange": [
      0,
      1.62
    ],
    "yRange": [
      -0.05,
      1.15
    ],
    "curves": [
      {
        "expr": "sin(x)**n",
        "label": "y = sinⁿx",
        "color": "#1e5c58"
      },
      {
        "expr": "cos(x)**n",
        "label": "y = cosⁿx",
        "color": "#285586",
        "dash": true
      }
    ],
    "params": [
      {
        "key": "n",
        "label": "次数 n",
        "min": 1,
        "max": 9,
        "step": 1,
        "value": 1
      }
    ],
    "areas": [
      {
        "upper": "sin(x)**n",
        "lower": "0",
        "from": 0,
        "to": 1.5708,
        "label": "Iₙ = ∫₀^(π/2) sinⁿx dx",
        "color": "#9a3f2d"
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 1.1,
        "label": "P",
        "draggable": true
      }
    ],
    "vlines": [
      {
        "x": 1.5708,
        "label": "x = π/2",
        "color": "#6b7473"
      }
    ],
    "caption": "n 越大，y=sinⁿx（及对称的 cosⁿx）在 [0,π/2] 中部越贴近 x 轴，隆起越来越集中在端点附近，阴影面积 Iₙ 随之变小但始终为正。拖动 n 观察曲线形状与 Iₙ 的变化。"
  },
  {
    "id": "2026-12-17-变限积分概念",
    "xRange": [
      0,
      6.5
    ],
    "yRange": [
      -1.5,
      2.5
    ],
    "curves": [
      {
        "expr": "sin(x)",
        "label": "f(t) = sin t",
        "color": "#1e5c58"
      },
      {
        "expr": "1-cos(x)",
        "label": "F(x) = ∫₀ˣ sin t dt = 1−cos x",
        "color": "#9a3f2d"
      }
    ],
    "params": [
      {
        "key": "b",
        "label": "上限 x",
        "min": 0,
        "max": 6.2,
        "step": 0.05,
        "value": 1.5708
      }
    ],
    "areas": [
      {
        "upper": "sin(x)",
        "lower": "0",
        "from": 0,
        "to": "b",
        "label": "F(b) = 阴影面积",
        "color": "#285586"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "b",
        "label": "P",
        "draggable": true
      },
      {
        "curve": 1,
        "xParam": "b",
        "label": "F(b)",
        "draggable": false
      }
    ],
    "caption": "F(x)=∫₀ˣ sin t dt 是从 0 到 x 的曲线下带符号面积：F′=sin x，新增窄条的高就是 f(x)。拖动 P 或滑块改变上限 x，观察阴影面积与红点 F(x)=1−cos x 同步变化；F(π/2)=1，在 x=π 处取得最大值 2。"
  },
  {
    "id": "2026-12-17-变限积分求导方法",
    "xRange": [
      0,
      6.6
    ],
    "yRange": [
      -1.5,
      1.5
    ],
    "curves": [
      {
        "expr": "sin(x)",
        "label": "f(x) = sin x",
        "color": "#1e5c58"
      }
    ],
    "params": [
      {
        "key": "b",
        "label": "上限 b",
        "min": 0,
        "max": 6.4,
        "step": 0.05,
        "value": 2.5
      }
    ],
    "areas": [
      {
        "upper": "sin(x)",
        "lower": "0",
        "from": 0,
        "to": "b",
        "color": "#1e5c58",
        "label": "Φ"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "b",
        "label": "P",
        "draggable": true
      }
    ],
    "caption": "Φ(b)=∫₀ᵇ sin t dt，变限积分求导得 Φ′(b)=sin b：阴影面积的变化率等于 P 点的高度。拖动 P 点或滑块。"
  },
  {
    "id": "2026-12-17-无穷限反常积分",
    "xRange": [
      0,
      6.5
    ],
    "yRange": [
      -0.3,
      3.0
    ],
    "curves": [
      {
        "expr": "exp(-x)",
        "label": "y = e⁻ˣ",
        "color": "#1e5c58"
      }
    ],
    "paramCurves": [
      {
        "xExpr": "t",
        "yExpr": "1/t",
        "tRange": [
          1,
          6.5
        ],
        "label": "y = 1/x（比较）",
        "color": "#6b7473",
        "dash": true,
        "samples": 300
      }
    ],
    "params": [
      {
        "key": "b",
        "label": "上限 b",
        "min": 1,
        "max": 6,
        "step": 0.1,
        "value": 4
      }
    ],
    "areas": [
      {
        "upper": "exp(-x)",
        "lower": "0",
        "from": 0,
        "to": "b",
        "label": "∫₀ᵇ e⁻ˣ dx → 1",
        "color": "#9a3f2d"
      },
      {
        "upper": "1/x",
        "lower": "0",
        "from": 1,
        "to": "b",
        "label": "∫₁ᵇ dx/x = ln b",
        "color": "#6b7473"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "b",
        "label": "P",
        "draggable": true
      }
    ],
    "caption": "反常积分是把尾巴延伸到无穷远的曲边面积：y=e⁻ˣ 的尾巴无限长但面积收敛，∫₀^∞ e⁻ˣdx=1；y=1/x 的尾巴瘦得不够快，∫₁^∞ dx/x=lim ln b=+∞ 发散。拖动 P 改变上限 b，比较两块阴影面积的增长。"
  },
  {
    "id": "2026-12-17-无界函数反常积分（瑕积分）",
    "xRange": [
      0,
      1.4
    ],
    "yRange": [
      -0.15,
      5.2
    ],
    "curves": [
      {
        "expr": "1/sqrt(x)",
        "label": "y = 1/√x",
        "color": "#1e5c58"
      }
    ],
    "params": [
      {
        "key": "eps",
        "label": "下限 ε",
        "min": 0.05,
        "max": 0.6,
        "step": 0.01,
        "value": 0.1
      }
    ],
    "areas": [
      {
        "upper": "1/sqrt(x)",
        "lower": "0",
        "from": "eps",
        "to": 1,
        "label": "∫ε¹ dx/√x = 2−2√ε",
        "color": "#9a3f2d"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "eps",
        "label": "P",
        "draggable": true
      }
    ],
    "vlines": [
      {
        "x": 0,
        "label": "瑕点 x = 0",
        "color": "#b07d2b"
      }
    ],
    "caption": "x→0⁺ 时 y=1/√x→+∞，瑕点在 x=0；尖峰越高越窄，∫_ε¹ dx/√x = 2−2√ε → 2 收敛（p=1/2<1）。拖动 P 改变下限 ε，阴影面积趋近有限值 2；换成 1/x 或 1/x² 则发散。"
  },
  {
    "id": "2026-12-17-反常积分收敛性判别法",
    "xRange": [
      1,
      8.5
    ],
    "yRange": [
      -0.05,
      1.15
    ],
    "curves": [
      {
        "expr": "1/(x**2+1)",
        "label": "f(x) = 1/(x²+1)",
        "color": "#1e5c58"
      },
      {
        "expr": "1/x**2",
        "label": "g(x) = 1/x²（在 f 上方）",
        "color": "#9a3f2d",
        "dash": true
      }
    ],
    "params": [
      {
        "key": "b",
        "label": "上限 b",
        "min": 1.5,
        "max": 8,
        "step": 0.1,
        "value": 5
      }
    ],
    "areas": [
      {
        "upper": "1/x**2",
        "lower": "0",
        "from": 1,
        "to": "b",
        "label": "∫₁ᵇ g dx（g 的阴影）",
        "color": "#b07d2b"
      },
      {
        "upper": "1/(x**2+1)",
        "lower": "0",
        "from": 1,
        "to": "b",
        "label": "∫₁ᵇ f dx（f 的阴影）",
        "color": "#285586"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "b",
        "label": "P",
        "draggable": true
      }
    ],
    "texts": [
      {
        "at": [
          3.0,
          0.92
        ],
        "text": "f ≤ g，g 面积有限 ⇒ f 收敛",
        "anchor": "left",
        "size": 12,
        "color": "#3d4a4e"
      }
    ],
    "caption": "在 [1,+∞) 上 f(x)=1/(x²+1) ≤ g(x)=1/x²，且 ∫₁^∞ dx/x²=1 收敛，故 f 的积分也收敛；x→∞ 时 f/g→1，两条曲线几乎重合，与图像中“两条曲线在远处几乎重合”一致。拖动 P 改变上限 b，比较两块阴影面积。"
  },
  {
    "id": "2026-12-17-重要判敛尺度",
    "xRange": [
      2,
      14
    ],
    "yRange": [
      -0.05,
      1.3
    ],
    "curves": [
      {
        "expr": "1/x**p",
        "label": "y = 1/xᵖ",
        "color": "#1e5c58"
      },
      {
        "expr": "1/(x*log(x)**2)",
        "label": "y = 1/(x ln²x)：q=2 收敛",
        "color": "#b07d2b"
      },
      {
        "expr": "1/(x*log(x))",
        "label": "y = 1/(x ln x)：q=1 发散",
        "color": "#6b7473",
        "dash": true
      }
    ],
    "params": [
      {
        "key": "p",
        "label": "指数 p",
        "min": 0.5,
        "max": 2.5,
        "step": 0.1,
        "value": 1
      },
      {
        "key": "b",
        "label": "积分上限 b",
        "min": 2.5,
        "max": 14,
        "step": 0.1,
        "value": 8
      }
    ],
    "areas": [
      {
        "upper": "1/x**p",
        "lower": "0",
        "from": 2,
        "to": "b",
        "label": "∫₂ᵇ dx/xᵖ",
        "color": "#9a3f2d"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "b",
        "label": "P",
        "draggable": true
      }
    ],
    "caption": "不同衰减速度对应不同面积的尾巴：y=1/xᵖ 在 p>1 时下降更快、∫₂^∞ dx/xᵖ 收敛，p≤1 时发散；p=1 是临界线，分母多加 ln²x 后 ∫₂^∞ dx/(x ln²x) 收敛，而 ∫₂^∞ dx/(x ln x) 仍发散。拖动 p 与上限 b 观察曲线和阴影面积。"
  },
  {
    "id": "2026-12-17-微元法",
    "xRange": [
      0,
      4
    ],
    "yRange": [
      -0.3,
      2.3
    ],
    "caption": "把曲边梯形竖切成宽 dx 的细条：dx 很小时窄条近似高 f(x) 的矩形，面积微元 dS=f(x)dx，累加取极限得 ∫ₐᵇ f(x)dx。拖动 x0 移动细条、拖动 d 改变宽度。",
    "curves": [
      {
        "expr": "sqrt(x)",
        "label": "y = f(x) = √x",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "params": [
      {
        "key": "x0",
        "label": "细条位置 x",
        "min": 0.05,
        "max": 3.1,
        "value": 1,
        "step": 0.05
      },
      {
        "key": "d",
        "label": "细条宽 dx",
        "min": 0.05,
        "max": 0.8,
        "value": 0.25,
        "step": 0.01
      }
    ],
    "areas": [
      {
        "upper": "sqrt(x)",
        "lower": "0",
        "from": 0,
        "to": 4,
        "label": "S = ∫ f(x)dx",
        "color": "#b07d2b"
      }
    ],
    "polygons": [
      {
        "points": [
          [
            "x0",
            "0"
          ],
          [
            "x0",
            "sqrt(x0)"
          ],
          [
            "x0+d",
            "sqrt(x0)"
          ],
          [
            "x0+d",
            "0"
          ]
        ],
        "label": "dS ≈ f(x)dx",
        "labelAt": [
          "x0+d/2",
          "sqrt(x0)/2"
        ],
        "color": "#9a3f2d",
        "fillOpacity": 0.25,
        "strokeOpacity": 0.8,
        "width": 1.8
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P",
        "draggable": true,
        "color": "#1e5c58"
      }
    ],
    "texts": [
      {
        "at": [
          2.35,
          2.0
        ],
        "text": "窄条近似矩形：高 f(x)，宽 dx",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-定积分几何应用",
    "xRange": [
      -0.5,
      4.5
    ],
    "yRange": [
      -2.3,
      2.3
    ],
    "caption": "曲线 y=f(x) 绕 x 轴旋转成“花瓶”：位置 x 处切出半径 f(x)、厚 dx 的圆盘，体积微元 dV=πf²(x)dx；弧长微元 ds=√(dx²+dy²)。拖动 x0 移动圆盘。",
    "curves": [
      {
        "expr": "sqrt(x)",
        "label": "y = f(x)（上边界）",
        "color": "#1e5c58",
        "width": 2.4
      },
      {
        "expr": "-sqrt(x)",
        "label": "−f(x)（旋转后的下边界）",
        "color": "#285586",
        "width": 2.0
      }
    ],
    "paramCurves": [
      {
        "xExpr": "x0 + 0.15*cos(t)",
        "yExpr": "sqrt(x0)*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "横截圆盘（半径 f(x0)）",
        "color": "#9a3f2d",
        "samples": 180
      }
    ],
    "params": [
      {
        "key": "x0",
        "label": "薄片位置 x",
        "min": 0.2,
        "max": 3.5,
        "value": 1.5,
        "step": 0.05
      }
    ],
    "segments": [
      {
        "from": [
          "x0",
          "0"
        ],
        "to": [
          "x0",
          "sqrt(x0)"
        ],
        "label": "f(x)",
        "labelAt": [
          "x0+0.35",
          "sqrt(x0)/2"
        ],
        "arrow": false,
        "color": "#9a3f2d",
        "width": 1.8
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P",
        "draggable": true,
        "color": "#1e5c58"
      }
    ],
    "texts": [
      {
        "at": [
          2.5,
          2.05
        ],
        "text": "圆盘：半径 f(x)，厚 dx",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-定积分求平面图形面积",
    "xRange": [
      0,
      1.25
    ],
    "yRange": [
      -0.1,
      1.5
    ],
    "curves": [
      {
        "expr": "x**2",
        "label": "y = x²",
        "color": "#1e5c58"
      },
      {
        "expr": "x",
        "label": "y = x",
        "color": "#9a3f2d"
      }
    ],
    "params": [
      {
        "key": "b",
        "label": "上限 b",
        "min": 0,
        "max": 1,
        "step": 0.02,
        "value": 1
      }
    ],
    "areas": [
      {
        "upper": "x",
        "lower": "x**2",
        "from": 0,
        "to": "b",
        "color": "#b07d2b",
        "label": "S"
      }
    ],
    "points": [
      {
        "curve": 1,
        "xParam": "b",
        "label": "P",
        "draggable": true
      }
    ],
    "caption": "阴影是 y=x 与 y=x² 在 [0,b] 上围成的面积：S=b²/2−b³/3。b=1 时 S=1/6；拖动 P 点或滑块改变 b。"
  },
  {
    "id": "2026-12-17-变力沿直线做功",
    "xRange": [
      0,
      4.8
    ],
    "yRange": [
      -0.5,
      12
    ],
    "caption": "功是 F-x 图线下方、x 轴上方介于 0 与 x₂ 间的面积：恒力为矩形，弹簧 F=kx 为三角形，W=½k x₂²（x₁>0 时为梯形 ½k(x₂²−x₁²)）。拖动 x₂ 改变上限、拖动 k 改变斜率。",
    "curves": [
      {
        "expr": "k*x",
        "label": "F = k x（弹簧弹力）",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "params": [
      {
        "key": "x2",
        "label": "终点 x₂",
        "min": 0.5,
        "max": 4.5,
        "value": 3,
        "step": 0.1
      },
      {
        "key": "k",
        "label": "劲度系数 k",
        "min": 0.5,
        "max": 2.5,
        "value": 2,
        "step": 0.05
      }
    ],
    "areas": [
      {
        "upper": "k*x",
        "lower": "0",
        "from": 0,
        "to": "x2",
        "label": "W",
        "color": "#9a3f2d"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x2",
        "label": "x₂",
        "draggable": true,
        "color": "#1e5c58"
      }
    ],
    "texts": [
      {
        "at": [
          2.2,
          10.8
        ],
        "text": "阴影面积 = 做功 W = ½k x₂²",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-定积分应用：水压力",
    "xRange": [
      -3.8,
      5.0
    ],
    "yRange": [
      -4.8,
      0.9
    ],
    "caption": "铅直矩形板浸在水中：深度 x 处压强 p=ρgx，水平窄条面积 L·dx，总压力 F=∫₀ʰ ρg x L dx；越深压强越大（箭头越长）。拖动 d 移动窄条、拖动 L 改变板宽。",
    "params": [
      {
        "key": "L",
        "label": "板宽 L",
        "min": 1,
        "max": 5,
        "value": 3,
        "step": 0.1
      },
      {
        "key": "d",
        "label": "窄条深度 x",
        "min": 0.1,
        "max": 3.4,
        "value": 1.8,
        "step": 0.05
      }
    ],
    "hlines": [
      {
        "y": 0,
        "label": "水面（深度 x = 0）",
        "color": "#285586"
      }
    ],
    "polygons": [
      {
        "points": [
          [
            "-L/2",
            "0"
          ],
          [
            "L/2",
            "0"
          ],
          [
            "L/2",
            "-4"
          ],
          [
            "-L/2",
            "-4"
          ]
        ],
        "label": "矩形板 h = 4",
        "labelAt": [
          0,
          -3.55
        ],
        "color": "#285586",
        "fillOpacity": 0.1,
        "strokeOpacity": 0.7,
        "width": 1.8
      },
      {
        "points": [
          [
            "-L/2",
            "-d"
          ],
          [
            "L/2",
            "-d"
          ],
          [
            "L/2",
            "-d-0.25"
          ],
          [
            "-L/2",
            "-d-0.25"
          ]
        ],
        "label": "窄条 L·dx",
        "labelAt": [
          0,
          "-d-0.12"
        ],
        "color": "#9a3f2d",
        "fillOpacity": 0.3,
        "strokeOpacity": 0.8,
        "width": 1.5
      }
    ],
    "segments": [
      {
        "from": [
          "L/2+0.3",
          "-d-0.12"
        ],
        "to": [
          "L/2+0.3",
          "-d-0.12-0.3*d"
        ],
        "label": "p = ρgx",
        "labelAt": [
          "L/2+0.85",
          "-d-0.12-0.15*d"
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2.0
      },
      {
        "from": [
          "-L/2-0.4",
          "0"
        ],
        "to": [
          "-L/2-0.4",
          "-4"
        ],
        "label": "深度 x",
        "labelAt": [
          "-L/2-1.0",
          "-2"
        ],
        "arrow": true,
        "color": "#6b7473",
        "width": 1.5
      }
    ],
    "texts": [
      {
        "at": [
          0,
          0.45
        ],
        "text": "越深压强越大：p = ρgx",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-定积分应用：引力",
    "xRange": [
      -1.2,
      5.2
    ],
    "yRange": [
      -3.2,
      3.2
    ],
    "caption": "棒竖放在 y 轴、质点 M 在 (a,0)：棒上小段 dy 与 M 的距离 r=√(a²+y²)，上下对称小段的竖直引力分量抵消，只剩指向棒的水平分量，总引力沿 x 轴。拖动 y 移动小段、拖动 a 移动 M。",
    "curves": [
      {
        "expr": "0",
        "label": "x 轴",
        "color": "#6b7473",
        "width": 1.2
      }
    ],
    "params": [
      {
        "key": "a",
        "label": "a（M 到棒的距离）",
        "min": 0.8,
        "max": 4,
        "value": 2.2,
        "step": 0.1
      },
      {
        "key": "y0",
        "label": "y（小段位置）",
        "min": -1.8,
        "max": 1.8,
        "value": 1.2,
        "step": 0.05
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "a",
        "label": "M",
        "draggable": true,
        "color": "#285586"
      },
      {
        "x": 0,
        "y": 0,
        "label": "O",
        "draggable": false
      }
    ],
    "segments": [
      {
        "from": [
          0,
          -2
        ],
        "to": [
          0,
          2
        ],
        "label": "棒（长 l）",
        "labelAt": [
          0.4,
          2.35
        ],
        "arrow": false,
        "color": "#285586",
        "width": 3.0
      },
      {
        "from": [
          0,
          "y0-0.2"
        ],
        "to": [
          0,
          "y0+0.2"
        ],
        "label": "dy",
        "labelAt": [
          -0.32,
          "y0"
        ],
        "arrow": false,
        "color": "#9a3f2d",
        "width": 3.2
      },
      {
        "from": [
          0,
          "-y0-0.2"
        ],
        "to": [
          0,
          "-y0+0.2"
        ],
        "label": "对称小段",
        "labelAt": [
          -0.62,
          "-y0"
        ],
        "arrow": false,
        "color": "#6b7473",
        "dash": true,
        "width": 2.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "a",
          "0"
        ],
        "label": "a",
        "labelAt": [
          "a/2",
          -0.25
        ],
        "arrow": false,
        "color": "#285586",
        "width": 1.6
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          0,
          "y0"
        ],
        "label": "y",
        "labelAt": [
          0.28,
          "y0/2"
        ],
        "arrow": false,
        "color": "#285586",
        "width": 1.6
      },
      {
        "from": [
          "a",
          "0"
        ],
        "to": [
          0,
          "y0"
        ],
        "label": "r = √(a²+y²)",
        "labelAt": [
          "a*0.55",
          "y0*0.55"
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          "a",
          "0"
        ],
        "to": [
          0,
          "-y0"
        ],
        "label": "对称小段引力",
        "labelAt": [
          "a*0.55",
          "-y0*0.55"
        ],
        "arrow": true,
        "color": "#6b7473",
        "dash": true,
        "width": 1.6
      }
    ],
    "texts": [
      {
        "at": [
          2.4,
          2.65
        ],
        "text": "竖直分量抵消，只剩水平分量 ∝ a/r",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-定积分在经济分析中的应用",
    "xRange": [
      -0.5,
      10.5
    ],
    "yRange": [
      -0.8,
      6
    ],
    "caption": "边际成本曲线 C′(q) 与 q 轴、直线 q=q₀ 围成的面积，就是生产 q₀ 个单位的总可变成本 ∫₀^{q₀} C′(q)dq；再加上固定成本 C₀ 才是总成本。拖动 q₀ 改变上限观察面积。",
    "curves": [
      {
        "expr": "1+0.4*x",
        "label": "边际成本 C′(q)",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "params": [
      {
        "key": "q0",
        "label": "产量 q₀",
        "min": 0,
        "max": 10,
        "value": 6,
        "step": 0.1
      }
    ],
    "areas": [
      {
        "upper": "1+0.4*x",
        "lower": "0",
        "from": 0,
        "to": "q0",
        "label": "可变成本",
        "color": "#9a3f2d"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "q0",
        "label": "q₀",
        "draggable": true,
        "color": "#1e5c58"
      }
    ],
    "texts": [
      {
        "at": [
          5.2,
          5.4
        ],
        "text": "阴影 = ∫₀^{q₀} C′(q)dq，再加固定成本 C₀",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-一阶微分方程",
    "xRange": [
      -2.3,
      2.0
    ],
    "yRange": [
      -1.5,
      7.0
    ],
    "caption": "y′=y 的解在几何上是一族积分曲线 y=Ceˣ：每点切线斜率等于该点的 y 值（小箭头方向），解曲线处处与箭头相切。初始条件 y(0)=1 选中 C=1 这条过 (0,1) 的曲线。拖动 C 换一条曲线，拖动 P 看切线斜率。",
    "params": [
      {
        "key": "c",
        "label": "常数 C",
        "min": 0.2,
        "max": 2.0,
        "value": 1,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "c*exp(x)",
        "label": "y = C eˣ",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "segments": [
      {
        "from": [
          -2.08,
          -0.656
        ],
        "to": [
          -1.72,
          -0.944
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          -2.08,
          0.328
        ],
        "to": [
          -1.72,
          0.472
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          -2.08,
          1.312
        ],
        "to": [
          -1.72,
          1.888
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          -2.08,
          2.296
        ],
        "to": [
          -1.72,
          3.304
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          -1.18,
          -0.656
        ],
        "to": [
          -0.82,
          -0.944
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          -1.18,
          0.328
        ],
        "to": [
          -0.82,
          0.472
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          -1.18,
          1.312
        ],
        "to": [
          -0.82,
          1.888
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          -1.18,
          2.296
        ],
        "to": [
          -0.82,
          3.304
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          -0.28,
          -0.656
        ],
        "to": [
          0.08,
          -0.944
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          -0.28,
          0.328
        ],
        "to": [
          0.08,
          0.472
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          -0.28,
          1.312
        ],
        "to": [
          0.08,
          1.888
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          -0.28,
          2.296
        ],
        "to": [
          0.08,
          3.304
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          0.62,
          -0.656
        ],
        "to": [
          0.98,
          -0.944
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          0.62,
          0.328
        ],
        "to": [
          0.98,
          0.472
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          0.62,
          1.312
        ],
        "to": [
          0.98,
          1.888
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          0.62,
          2.296
        ],
        "to": [
          0.98,
          3.304
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          1.52,
          -0.656
        ],
        "to": [
          1.88,
          -0.944
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          1.52,
          0.328
        ],
        "to": [
          1.88,
          0.472
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          1.52,
          1.312
        ],
        "to": [
          1.88,
          1.888
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          1.52,
          2.296
        ],
        "to": [
          1.88,
          3.304
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 0.8,
        "label": "P",
        "draggable": true
      },
      {
        "x": 0,
        "y": 1,
        "label": "初始点 (0,1)",
        "draggable": false,
        "color": "#9a3f2d"
      }
    ],
    "texts": [
      {
        "at": [
          -1.6,
          6.35
        ],
        "text": "小箭头斜率 = y（斜率场）",
        "anchor": "middle",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-二阶微分方程",
    "xRange": [
      0,
      6.6
    ],
    "yRange": [
      -1.15,
      1.15
    ],
    "caption": "特征根 r=−1±2i 决定解 y=e^(−x)(C₁cos2x+C₂sin2x) 的形状：外侧 e^(−x) 是包络，把振幅压向 0；cos2x 的周期是 π，决定摆动疏密。拖动 α、β 观察包络与振荡（α=0 时变为等幅振荡）。",
    "params": [
      {
        "key": "a",
        "label": "实部 α",
        "min": -1.5,
        "max": 0,
        "value": -1,
        "step": 0.05
      },
      {
        "key": "b",
        "label": "虚部 β",
        "min": 0.5,
        "max": 3,
        "value": 2,
        "step": 0.1
      }
    ],
    "curves": [
      {
        "expr": "exp(a*x)*cos(b*x)",
        "label": "y = e^(αx) cos(βx)",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "exp(a*x)",
        "label": "包络 +e^(αx)",
        "color": "#9a3f2d",
        "dash": true,
        "width": 1.6
      },
      {
        "expr": "-exp(a*x)",
        "label": "包络 −e^(αx)",
        "color": "#9a3f2d",
        "dash": true,
        "width": 1.6
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 1.2,
        "label": "P",
        "draggable": true
      }
    ]
  },
  {
    "id": "2026-12-17-高阶常系数线性齐次微分方程",
    "xRange": [
      -2,
      2
    ],
    "yRange": [
      -3,
      3
    ],
    "caption": "把特征根 λ=α±iβ 画在复平面上：实部 α 决定振幅 e^(αx) 的增长（α>0）或衰减（α<0），虚部 β 决定振荡快慢（周期 2π/β）；根在虚轴上（α=0）时等幅振荡，重根则多乘 x 因子。拖动 α、β 观察根的移动。",
    "params": [
      {
        "key": "a",
        "label": "实部 α",
        "min": -1.5,
        "max": 1.5,
        "value": 1,
        "step": 0.05
      },
      {
        "key": "b",
        "label": "虚部 β",
        "min": 0,
        "max": 2.5,
        "value": 2,
        "step": 0.05
      }
    ],
    "vlines": [
      {
        "x": 0,
        "label": "虚轴 Im",
        "color": "#285586"
      }
    ],
    "hlines": [
      {
        "y": 0,
        "label": "实轴 Re",
        "color": "#285586"
      }
    ],
    "circles": [
      {
        "center": [
          "a",
          "b"
        ],
        "r": "0.09",
        "label": "α+iβ",
        "labelAt": [
          "a+0.3",
          "b+0.1"
        ],
        "color": "#9a3f2d",
        "fill": true,
        "fillOpacity": 0.9,
        "width": 1.5
      },
      {
        "center": [
          "a",
          "-b"
        ],
        "r": "0.09",
        "label": "α−iβ",
        "labelAt": [
          "a+0.3",
          "-b-0.2"
        ],
        "color": "#9a3f2d",
        "fill": true,
        "fillOpacity": 0.9,
        "width": 1.5
      },
      {
        "center": [
          0,
          0
        ],
        "r": "0.09",
        "label": "重根 0",
        "labelAt": [
          0.0,
          -0.34
        ],
        "color": "#6b7473",
        "fill": true,
        "fillOpacity": 0.9,
        "width": 1.5
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "a",
          "b"
        ],
        "dash": true,
        "color": "#285586",
        "width": 1.4,
        "label": "|λ|",
        "labelAt": [
          "a/2",
          "b/2+0.12"
        ]
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "a",
          0
        ],
        "color": "#6b7473",
        "width": 1.2,
        "label": "α",
        "labelAt": [
          "a/2",
          -0.22
        ]
      },
      {
        "from": [
          "a",
          0
        ],
        "to": [
          "a",
          "b"
        ],
        "color": "#6b7473",
        "width": 1.2,
        "label": "β",
        "labelAt": [
          "a-0.24",
          "b/2"
        ]
      }
    ],
    "texts": [
      {
        "at": [
          1.15,
          2.68
        ],
        "text": "右半平面：振幅增长",
        "anchor": "middle",
        "size": 11,
        "color": "#9a3f2d"
      },
      {
        "at": [
          -1.2,
          2.68
        ],
        "text": "左半平面：振幅衰减",
        "anchor": "middle",
        "size": 11,
        "color": "#1e5c58"
      },
      {
        "at": [
          -1.35,
          -2.68
        ],
        "text": "虚轴 α=0：等幅振荡",
        "anchor": "middle",
        "size": 11,
        "color": "#b07d2b"
      }
    ]
  },
  {
    "id": "2026-12-17-欧拉方程",
    "xRange": [
      0.6,
      23.5
    ],
    "yRange": [
      -0.7,
      3.4
    ],
    "caption": "令 x=eᵗ（即 t=ln x）：x 轴上按 1、e、e²、e³ 越来越稀疏的刻度，映射到 t 轴后变成等距的 0、1、2、3。欧拉方程里的伸缩不变性因此化为常系数方程，幂函数 xᵏ 变成 eᵏᵗ。拖动 t 或 P 看点沿曲线移动。",
    "params": [
      {
        "key": "t0",
        "label": "t",
        "min": 0,
        "max": 3,
        "value": 1.5,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "exp(t)",
        "yExpr": "t",
        "tRange": [
          -0.4,
          3
        ],
        "label": "t = ln x（x=eᵗ）",
        "color": "#1e5c58",
        "samples": 240,
        "width": 2.4
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "x=eᵗ",
        "draggable": true,
        "color": "#9a3f2d"
      },
      {
        "x": 1,
        "y": 0,
        "label": "(1, 0)",
        "draggable": false
      },
      {
        "x": 2.718282,
        "y": 1,
        "label": "(e, 1)",
        "draggable": false
      },
      {
        "x": 7.389056,
        "y": 2,
        "label": "(e², 2)",
        "draggable": false
      },
      {
        "x": 20.085537,
        "y": 3,
        "label": "(e³, 3)",
        "draggable": false
      }
    ],
    "texts": [
      {
        "at": [
          12.0,
          3.12
        ],
        "text": "t 轴等距 0,1,2,3 → x 轴按 1, e, e², e³ 对数刻度",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-向量的概念",
    "xRange": [
      -1,
      5
    ],
    "yRange": [
      -1.1,
      3
    ],
    "caption": "把向量画成有向线段：线段长表示模，箭头表示方向；拖动滑块改变 |a| 和夹角 θ，拖动 P 点让 b 转向。把 b 平移到 a 的终点后仍与 b 等长同向，说明自由向量只由大小和方向决定；OP 是 b 的单位向量，|OP|=1。",
    "params": [
      {
        "key": "L",
        "label": "|a|",
        "min": 1.2,
        "max": 3,
        "value": 2.6,
        "step": 0.1
      },
      {
        "key": "th",
        "label": "夹角 θ",
        "min": 0.3,
        "max": 2.9,
        "value": 1.05,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "cos(t)",
        "yExpr": "sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "color": "#6b7473",
        "samples": 120
      }
    ],
    "circles": [
      {
        "center": [
          0,
          0
        ],
        "r": "1",
        "label": "单位圆",
        "labelAt": [
          "-0.82",
          "0.72"
        ],
        "color": "#6b7473",
        "fill": false,
        "dash": true,
        "width": 1.3
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "L",
          "0"
        ],
        "label": "a",
        "labelAt": [
          "0.5*L",
          "-0.25"
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.4
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "1.8*cos(th)",
          "1.8*sin(th)"
        ],
        "label": "b",
        "labelAt": [
          "1.35*cos(th)-0.18*sin(th)",
          "1.35*sin(th)+0.18*cos(th)"
        ],
        "arrow": true,
        "color": "#285586",
        "width": 2.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "cos(th)",
          "sin(th)"
        ],
        "label": "b/|b|",
        "labelAt": [
          "0.62*cos(th)-0.15*sin(th)",
          "0.62*sin(th)+0.15*cos(th)"
        ],
        "arrow": true,
        "color": "#b07d2b",
        "width": 1.6
      },
      {
        "from": [
          "L",
          "0"
        ],
        "to": [
          "L+1.8*cos(th)",
          "1.8*sin(th)"
        ],
        "label": "b（平移）",
        "labelAt": [
          "L+0.9*cos(th)+0.15*sin(th)",
          "0.9*sin(th)-0.2*cos(th)"
        ],
        "arrow": true,
        "dash": true,
        "color": "#285586",
        "width": 1.8
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "th",
        "label": "P",
        "draggable": true,
        "color": "#b07d2b"
      }
    ],
    "texts": [
      {
        "at": [
          0.1,
          2.6
        ],
        "text": "b 平移到 A 后与 b 等长同向",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          "0.65*cos(th/2)",
          "0.65*sin(th/2)"
        ],
        "text": "θ",
        "anchor": "middle",
        "size": 15,
        "color": "#9a3f2d"
      },
      {
        "at": [
          1.1,
          -0.85
        ],
        "text": "θ=⟨a,b⟩∈[0,π]：θ=0 同向，θ=π 反向",
        "anchor": "start",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-向量线性运算",
    "xRange": [
      -2.3,
      4.4
    ],
    "yRange": [
      -0.9,
      2.2
    ],
    "caption": "拖动 θ 改变 a、b 的夹角：共起点的对角线 O→C 是 a+b，另一条对角线 B→A 是 a−b（从 b 的终点指向 a 的终点）；拖动 λ 让 λa 沿 a 方向伸缩，λ>0 同向、λ<0 反向，|λa|=|λ||a|。",
    "params": [
      {
        "key": "th",
        "label": "夹角 θ",
        "min": 0.35,
        "max": 2.6,
        "value": 0.9,
        "step": 0.05
      },
      {
        "key": "lam",
        "label": "数乘 λ",
        "min": -0.8,
        "max": 1.4,
        "value": 0.5,
        "step": 0.05
      }
    ],
    "polygons": [
      {
        "points": [
          [
            0,
            0
          ],
          [
            "2.4",
            "0"
          ],
          [
            "2.4+1.8*cos(th)",
            "1.8*sin(th)"
          ],
          [
            "1.8*cos(th)",
            "1.8*sin(th)"
          ]
        ],
        "color": "#285586",
        "fillOpacity": 0.08,
        "strokeOpacity": 0.3,
        "width": 1.2,
        "dash": false
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "2.4",
          "0"
        ],
        "label": "a",
        "labelAt": [
          "1.2",
          "-0.22"
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.4
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "1.8*cos(th)",
          "1.8*sin(th)"
        ],
        "label": "b",
        "labelAt": [
          "1.25*cos(th)-0.1",
          "1.25*sin(th)+0.15"
        ],
        "arrow": true,
        "color": "#285586",
        "width": 2.2
      },
      {
        "from": [
          "1.8*cos(th)",
          "1.8*sin(th)"
        ],
        "to": [
          "2.4+1.8*cos(th)",
          "1.8*sin(th)"
        ],
        "arrow": true,
        "dash": true,
        "color": "#1e5c58",
        "width": 1.5
      },
      {
        "from": [
          "2.4",
          "0"
        ],
        "to": [
          "2.4+1.8*cos(th)",
          "1.8*sin(th)"
        ],
        "label": "b",
        "labelAt": [
          "2.4+0.9*cos(th)",
          "0.9*sin(th)-0.25"
        ],
        "arrow": true,
        "dash": true,
        "color": "#285586",
        "width": 1.6
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "2.4+1.8*cos(th)",
          "1.8*sin(th)"
        ],
        "label": "a+b",
        "labelAt": [
          "0.5*(2.4+1.8*cos(th))-0.35",
          "0.9*sin(th)-0.35"
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2.4
      },
      {
        "from": [
          "1.8*cos(th)",
          "1.8*sin(th)"
        ],
        "to": [
          "2.4",
          "0"
        ],
        "label": "a−b",
        "labelAt": [
          "0.5*(2.4+1.8*cos(th))+0.2",
          "0.9*sin(th)+0.3"
        ],
        "arrow": true,
        "color": "#b07d2b",
        "width": 2.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "2.4*lam",
          "0"
        ],
        "label": "λa",
        "labelAt": [
          "1.2*lam",
          "0.3"
        ],
        "arrow": true,
        "color": "#6b7473",
        "width": 2
      }
    ],
    "texts": [
      {
        "at": [
          "0.55*cos(th/2)",
          "0.55*sin(th/2)"
        ],
        "text": "θ",
        "anchor": "middle",
        "size": 15,
        "color": "#9a3f2d"
      },
      {
        "at": [
          0.1,
          2.0
        ],
        "text": "a−b：共起点、指向被减数",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -2.2,
          -0.72
        ],
        "text": "λ>0 同向，λ<0 反向；|λa|=|λ||a|",
        "anchor": "start",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-空间直角坐标系",
    "xRange": [
      -2.5,
      4.5
    ],
    "yRange": [
      -1.8,
      4.6
    ],
    "caption": "拖动 x、y、z 三个滑块：从原点沿三条坐标轴分别走 x、y、z 格就得到点 M，得到一个以 O、M 为对角顶点的长方体，OM 是体对角线；M′ 是 M 在 xOy 面上的投影，竖线段 M′M 的长为 z。",
    "params": [
      {
        "key": "px",
        "label": "x 坐标",
        "min": 0.6,
        "max": 3,
        "value": 2,
        "step": 0.1
      },
      {
        "key": "py",
        "label": "y 坐标",
        "min": 0.6,
        "max": 3,
        "value": 2,
        "step": 0.1
      },
      {
        "key": "pz",
        "label": "z 坐标",
        "min": 0.5,
        "max": 3,
        "value": 2,
        "step": 0.1
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "4.2",
          "0"
        ],
        "label": "y",
        "labelAt": [
          "3.95",
          "0.3"
        ],
        "arrow": true,
        "color": "#3d4a4e",
        "width": 1.4
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "0",
          "4.2"
        ],
        "label": "z",
        "labelAt": [
          "0.3",
          "3.95"
        ],
        "arrow": true,
        "color": "#3d4a4e",
        "width": 1.4
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "-1.98",
          "-1.26"
        ],
        "label": "x",
        "labelAt": [
          "-2.25",
          "-1.0"
        ],
        "arrow": true,
        "color": "#3d4a4e",
        "width": 1.4
      },
      {
        "from": [
          "-0.55*px",
          "-0.35*px"
        ],
        "to": [
          "py-0.55*px",
          "-0.35*px"
        ],
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          "py",
          "0"
        ],
        "to": [
          "py-0.55*px",
          "-0.35*px"
        ],
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          "py-0.55*px",
          "-0.35*px"
        ],
        "to": [
          "py-0.55*px",
          "pz-0.35*px"
        ],
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          "-0.55*px",
          "-0.35*px"
        ],
        "to": [
          "-0.55*px",
          "pz-0.35*px"
        ],
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          "0",
          "pz"
        ],
        "to": [
          "-0.55*px",
          "pz-0.35*px"
        ],
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          "-0.55*px",
          "pz-0.35*px"
        ],
        "to": [
          "py-0.55*px",
          "pz-0.35*px"
        ],
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          "py",
          "0"
        ],
        "to": [
          "py",
          "pz"
        ],
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          "0",
          "pz"
        ],
        "to": [
          "py",
          "pz"
        ],
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          "py",
          "pz"
        ],
        "to": [
          "py-0.55*px",
          "pz-0.35*px"
        ],
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "py-0.55*px",
          "pz-0.35*px"
        ],
        "label": "OM",
        "labelAt": [
          "0.5*(py-0.55*px)+0.25",
          "0.5*(pz-0.35*px)+0.28"
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.5
      },
      {
        "from": [
          "py-0.55*px",
          "pz-0.35*px"
        ],
        "to": [
          "py-0.55*px",
          "-0.35*px"
        ],
        "label": "z",
        "labelAt": [
          "py-0.55*px+0.24",
          "0.5*pz-0.35*px"
        ],
        "color": "#9a3f2d",
        "width": 2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "py-0.55*px",
          "-0.35*px"
        ],
        "dash": true,
        "color": "#285586",
        "width": 1.8
      }
    ],
    "circles": [
      {
        "center": [
          "py-0.55*px",
          "pz-0.35*px"
        ],
        "r": "0.055",
        "label": "M",
        "labelAt": [
          "py-0.55*px+0.3",
          "pz-0.35*px+0.3"
        ],
        "color": "#1e5c58",
        "fill": true,
        "fillOpacity": 1,
        "width": 1
      },
      {
        "center": [
          "py-0.55*px",
          "-0.35*px"
        ],
        "r": "0.055",
        "label": "M′",
        "labelAt": [
          "py-0.55*px+0.3",
          "-0.35*px-0.3"
        ],
        "color": "#285586",
        "fill": true,
        "fillOpacity": 1,
        "width": 1
      }
    ],
    "texts": [
      {
        "at": [
          -2.4,
          4.35
        ],
        "text": "三条轴两两垂直，沿 x、y、z 方向各走一段到 M",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -2.4,
          -1.45
        ],
        "text": "x、y、z 是 M 到三个坐标面的有向距离；OM 是长方体体对角线",
        "anchor": "start",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-向量线性运算的坐标表示",
    "xRange": [
      -0.7,
      5.9
    ],
    "yRange": [
      -0.7,
      4.1
    ],
    "caption": "拖动 ax、ay 改变 a=(ax, ay)，则 b=2a 是沿同方向的伸缩（坐标成比例），OA、OB 落在同一条射线上；箭头 A→B 的坐标等于 B−A，就像把 A 平移到原点后 B 的新位置，坐标法把几何问题化成了数的运算。",
    "params": [
      {
        "key": "ax",
        "label": "a 的 x 坐标",
        "min": 1,
        "max": 2.5,
        "value": 2,
        "step": 0.1
      },
      {
        "key": "ay",
        "label": "a 的 y 坐标",
        "min": 0.7,
        "max": 1.8,
        "value": 1,
        "step": 0.1
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "ax",
          "ay"
        ],
        "label": "a",
        "labelAt": [
          "0.5*ax+0.22",
          "0.5*ay-0.2"
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.4
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "2*ax",
          "2*ay"
        ],
        "label": "b = 2a",
        "labelAt": [
          "1.05*ax+0.35",
          "1.05*ay-0.05"
        ],
        "arrow": true,
        "color": "#285586",
        "width": 2.4
      },
      {
        "from": [
          "ax",
          "ay"
        ],
        "to": [
          "2*ax",
          "2*ay"
        ],
        "label": "AB = b − a",
        "labelAt": [
          "1.55*ax+0.25",
          "1.55*ay-0.25"
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          "ax",
          "ay"
        ],
        "to": [
          "ax",
          "0"
        ],
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          "ax",
          "ay"
        ],
        "to": [
          "0",
          "ay"
        ],
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      }
    ],
    "texts": [
      {
        "at": [
          0.1,
          3.55
        ],
        "text": "a 与 2a 在同一条射线上：坐标成比例",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.1,
          3.15
        ],
        "text": "OA、OB 共线 ⇔ (bx, by)=2(ax, ay)",
        "anchor": "start",
        "size": 11,
        "color": "#6b7473"
      },
      {
        "at": [
          2.9,
          0.45
        ],
        "text": "AB 的坐标 = B − A = a",
        "anchor": "start",
        "size": 12,
        "color": "#9a3f2d"
      }
    ]
  },
  {
    "id": "2026-12-17-向量的模、方向角与方向余弦",
    "xRange": [
      -2,
      3.3
    ],
    "yRange": [
      -1.4,
      3.5
    ],
    "caption": "两次勾股：先在 xOy 面内由直角三角形得 |OM′|=√(x²+y²)，再在直角三角形 OMM′ 中得 |OM|=√(x²+y²+z²)。OM 与 x、y、z 轴正向的夹角 α、β、γ 的方向余弦就是单位向量在三条轴上的分量；拖动 x、y、z 滑块观察。",
    "params": [
      {
        "key": "px",
        "label": "x",
        "min": 0.6,
        "max": 3,
        "value": 2,
        "step": 0.1
      },
      {
        "key": "py",
        "label": "y",
        "min": 0.6,
        "max": 3,
        "value": 1.6,
        "step": 0.1
      },
      {
        "key": "pz",
        "label": "z",
        "min": 0.5,
        "max": 3,
        "value": 1.8,
        "step": 0.1
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "-0.55*px",
          "-0.35*px"
        ],
        "label": "x",
        "labelAt": [
          "-0.275*px-0.18",
          "-0.175*px-0.28"
        ],
        "color": "#b07d2b",
        "width": 2.2
      },
      {
        "from": [
          "-0.55*px",
          "-0.35*px"
        ],
        "to": [
          "py-0.55*px",
          "-0.35*px"
        ],
        "label": "y",
        "labelAt": [
          "0.5*py-0.55*px",
          "-0.35*px-0.32"
        ],
        "color": "#b07d2b",
        "width": 2.2
      },
      {
        "from": [
          "py-0.55*px",
          "-0.35*px"
        ],
        "to": [
          "py-0.55*px",
          "pz-0.35*px"
        ],
        "label": "z",
        "labelAt": [
          "py-0.55*px+0.25",
          "0.5*pz-0.35*px"
        ],
        "color": "#b07d2b",
        "width": 2.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "py-0.55*px",
          "-0.35*px"
        ],
        "label": "√(x²+y²)",
        "labelAt": [
          "0.5*(py-0.55*px)+0.32",
          "-0.175*px-0.3"
        ],
        "dash": true,
        "color": "#285586",
        "width": 2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "py-0.55*px",
          "pz-0.35*px"
        ],
        "label": "|OM|",
        "labelAt": [
          "0.5*(py-0.55*px)+0.45",
          "0.5*(pz-0.35*px)+0.28"
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.5
      }
    ],
    "circles": [
      {
        "center": [
          "py-0.55*px",
          "pz-0.35*px"
        ],
        "r": "0.05",
        "color": "#1e5c58",
        "fill": true,
        "fillOpacity": 1,
        "width": 1
      },
      {
        "center": [
          "py-0.55*px",
          "-0.35*px"
        ],
        "r": "0.05",
        "color": "#285586",
        "fill": true,
        "fillOpacity": 1,
        "width": 1
      },
      {
        "center": [
          "-0.55*px",
          "-0.35*px"
        ],
        "r": "0.05",
        "color": "#b07d2b",
        "fill": true,
        "fillOpacity": 1,
        "width": 1
      }
    ],
    "texts": [
      {
        "at": [
          "py-0.55*px+0.22",
          "pz-0.35*px+0.3"
        ],
        "text": "M(x,y,z)",
        "anchor": "start",
        "size": 12,
        "color": "#1e5c58"
      },
      {
        "at": [
          "py-0.55*px+0.22",
          "-0.35*px-0.38"
        ],
        "text": "M′(x,y,0)",
        "anchor": "start",
        "size": 12,
        "color": "#285586"
      },
      {
        "at": [
          -1.9,
          3.3
        ],
        "text": "两次勾股：|OM′|²=x²+y²，|OM|²=|OM′|²+z²",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -1.9,
          2.9
        ],
        "text": "OM 与 x、y、z 轴正向的夹角为 α、β、γ",
        "anchor": "start",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-数量积（点积、内积）",
    "xRange": [
      -2.8,
      4.4
    ],
    "yRange": [
      -0.8,
      2.9
    ],
    "caption": "把 b 投影到 a 所在的直线：底边 |b|cosθ 乘以 |a| 就是 a·b；θ 为锐角时投影为正，钝角时投影为负，直角时为 0。拖动滑块改变 |a| 与 θ，观察垂足 H 的位置和点积的符号。",
    "params": [
      {
        "key": "la",
        "label": "|a|",
        "min": 1.5,
        "max": 4,
        "value": 3,
        "step": 0.1
      },
      {
        "key": "th",
        "label": "夹角 θ",
        "min": 0.25,
        "max": 3,
        "value": 1.2,
        "step": 0.05
      }
    ],
    "polygons": [
      {
        "points": [
          [
            0,
            0
          ],
          [
            "2.4*cos(th)",
            "2.4*sin(th)"
          ],
          [
            "2.4*cos(th)",
            "0"
          ]
        ],
        "color": "#285586",
        "fillOpacity": 0.08,
        "strokeOpacity": 0.25,
        "width": 1.2,
        "dash": false
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "la",
          "0"
        ],
        "label": "a",
        "labelAt": [
          "0.5*la",
          "-0.24"
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.4
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "2.4*cos(th)",
          "2.4*sin(th)"
        ],
        "label": "b",
        "labelAt": [
          "1.5*cos(th)-0.3*sin(th)",
          "1.5*sin(th)+0.3*cos(th)"
        ],
        "arrow": true,
        "color": "#285586",
        "width": 2.2
      },
      {
        "from": [
          "2.4*cos(th)",
          "2.4*sin(th)"
        ],
        "to": [
          "2.4*cos(th)",
          "0"
        ],
        "label": "|b|sinθ",
        "labelAt": [
          "2.4*cos(th)+0.35",
          "1.2*sin(th)"
        ],
        "dash": true,
        "color": "#9a3f2d",
        "width": 1.4
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "2.4*cos(th)",
          "0"
        ],
        "label": "投影 = |b|cosθ",
        "labelAt": [
          "1.2*cos(th)",
          "-0.42"
        ],
        "color": "#b07d2b",
        "width": 2.4
      }
    ],
    "texts": [
      {
        "at": [
          -2.6,
          2.6
        ],
        "text": "a·b = |a||b|cosθ = |a|·(b 在 a 上的投影)",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          "0.55*cos(th/2)",
          "0.55*sin(th/2)"
        ],
        "text": "θ",
        "anchor": "middle",
        "size": 15,
        "color": "#9a3f2d"
      },
      {
        "at": [
          "2.4*cos(th)+0.12",
          "-0.32"
        ],
        "text": "H",
        "anchor": "start",
        "size": 12,
        "color": "#9a3f2d"
      }
    ]
  },
  {
    "id": "2026-12-17-向量积（叉积、外积）",
    "xRange": [
      -2.6,
      2.9
    ],
    "yRange": [
      -2.4,
      1.65
    ],
    "caption": "以 a、b 为邻边的平行四边形面积等于 |a×b|；n=a×b 垂直于 a、b 所在平面，方向由右手定则确定（图中把该平面画成 z=0，n 沿 +z 竖起）。拖动 θ 与 |b| 改变张角与面积，三角形面积是平行四边形面积的一半。",
    "params": [
      {
        "key": "th",
        "label": "夹角 θ",
        "min": 0.35,
        "max": 2.75,
        "value": 1.0,
        "step": 0.05
      },
      {
        "key": "lb",
        "label": "|b|",
        "min": 1,
        "max": 2.5,
        "value": 2,
        "step": 0.1
      }
    ],
    "polygons": [
      {
        "points": [
          [
            0,
            0
          ],
          [
            "-1.65",
            "-1.05"
          ],
          [
            "-1.65+0.9*lb*sin(th)-0.55*lb*cos(th)",
            "-1.05-0.35*lb*cos(th)"
          ],
          [
            "0.9*lb*sin(th)-0.55*lb*cos(th)",
            "-0.35*lb*cos(th)"
          ]
        ],
        "color": "#285586",
        "fillOpacity": 0.14,
        "strokeOpacity": 0.5,
        "width": 1.5,
        "dash": false
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "-1.65",
          "-1.05"
        ],
        "label": "a",
        "labelAt": [
          "-0.95",
          "-0.75"
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "0.9*lb*sin(th)-0.55*lb*cos(th)",
          "-0.35*lb*cos(th)"
        ],
        "label": "b",
        "labelAt": [
          "0.65*(0.9*lb*sin(th)-0.55*lb*cos(th))+0.1",
          "0.65*(-0.35*lb*cos(th))-0.25"
        ],
        "arrow": true,
        "color": "#285586",
        "width": 2.2
      },
      {
        "from": [
          "-1.65",
          "-1.05"
        ],
        "to": [
          "-1.65+0.9*lb*sin(th)-0.55*lb*cos(th)",
          "-1.05-0.35*lb*cos(th)"
        ],
        "label": "b",
        "labelAt": [
          "-1.65+0.5*(0.9*lb*sin(th)-0.55*lb*cos(th))",
          "-1.05+0.5*(-0.35*lb*cos(th))-0.25"
        ],
        "arrow": true,
        "dash": true,
        "color": "#285586",
        "width": 1.5
      },
      {
        "from": [
          "0.9*lb*sin(th)-0.55*lb*cos(th)",
          "-0.35*lb*cos(th)"
        ],
        "to": [
          "-1.65+0.9*lb*sin(th)-0.55*lb*cos(th)",
          "-1.05-0.35*lb*cos(th)"
        ],
        "label": "a",
        "labelAt": [
          "0.9*lb*sin(th)-0.55*lb*cos(th)-0.825+0.25",
          "-0.35*lb*cos(th)-0.525-0.2"
        ],
        "arrow": true,
        "dash": true,
        "color": "#1e5c58",
        "width": 1.5
      },
      {
        "from": [
          "0.5*(-1.65+0.9*lb*sin(th)-0.55*lb*cos(th))",
          "0.5*(-1.05-0.35*lb*cos(th))"
        ],
        "to": [
          "0.5*(-1.65+0.9*lb*sin(th)-0.55*lb*cos(th))",
          "0.5*(-1.05-0.35*lb*cos(th))+1.3"
        ],
        "label": "n = a×b",
        "labelAt": [
          "0.5*(-1.65+0.9*lb*sin(th)-0.55*lb*cos(th))-0.75",
          "0.5*(-1.05-0.35*lb*cos(th))+0.85"
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2.4
      }
    ],
    "texts": [
      {
        "at": [
          -2.5,
          1.4
        ],
        "text": "n 垂直于 a、b 所在平面，指向 +z（右手定则）",
        "anchor": "start",
        "size": 12,
        "color": "#9a3f2d"
      },
      {
        "at": [
          -2.5,
          -2.1
        ],
        "text": "|a×b| = |a||b|sinθ = 平行四边形面积 = 2·S△",
        "anchor": "start",
        "size": 12,
        "color": "#1e5c58"
      }
    ]
  },
  {
    "id": "2026-12-17-平面的点法式方程",
    "xRange": [
      -3.8,
      4.6
    ],
    "yRange": [
      -2.9,
      3.6
    ],
    "caption": "把平面与法向量截开看：截面内平面 S 是一条直线，M₀ 是平面上定点；拖动 M 沿平面滑动，M₀M 始终与法向量 n 垂直，即 M₀M·n=0；拖动 φ 改变平面朝向，法向量随之转动，说明法向量决定朝向、M₀ 决定位置。",
    "params": [
      {
        "key": "phi",
        "label": "法向方向 φ",
        "min": 0.2,
        "max": 2.6,
        "value": 1.0,
        "step": 0.05
      },
      {
        "key": "s",
        "label": "M 的位置 s",
        "min": -2.5,
        "max": 2.5,
        "value": 1.8,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "1 - t*sin(phi)",
        "yExpr": "1 + t*cos(phi)",
        "tRange": [
          -4,
          4
        ],
        "label": "平面 S（截面内直线）",
        "color": "#285586",
        "samples": 120
      }
    ],
    "polygons": [
      {
        "points": [
          [
            1,
            1
          ],
          [
            "1 - 0.22*sin(phi)",
            "1 + 0.22*cos(phi)"
          ],
          [
            "1 - 0.22*sin(phi)+0.22*cos(phi)",
            "1 + 0.22*cos(phi)+0.22*sin(phi)"
          ],
          [
            "1 + 0.22*cos(phi)",
            "1 + 0.22*sin(phi)"
          ]
        ],
        "color": "#6b7473",
        "fillOpacity": 0.1,
        "strokeOpacity": 0.8,
        "width": 1,
        "dash": false
      }
    ],
    "segments": [
      {
        "from": [
          1,
          1
        ],
        "to": [
          "1 - s*sin(phi)",
          "1 + s*cos(phi)"
        ],
        "label": "M₀M",
        "labelAt": [
          "1 - 0.5*s*sin(phi)+0.2*cos(phi)",
          "1 + 0.5*s*cos(phi)+0.2*sin(phi)"
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.4
      },
      {
        "from": [
          1,
          1
        ],
        "to": [
          "1 + 1.2*cos(phi)",
          "1 + 1.2*sin(phi)"
        ],
        "label": "n",
        "labelAt": [
          "1 + 1.45*cos(phi)",
          "1 + 1.45*sin(phi)"
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2.4
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "s",
        "label": "M",
        "draggable": true,
        "color": "#1e5c58"
      },
      {
        "x": 1,
        "y": 1,
        "label": "M₀",
        "draggable": false,
        "color": "#285586"
      }
    ],
    "texts": [
      {
        "at": [
          -3.6,
          -2.35
        ],
        "text": "M₀M·n = 0：M 在平面 S 上 ⇔ M₀M 与法向量 n 垂直",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -3.6,
          -2.68
        ],
        "text": "拖动 M 沿平面滑动；拖动 φ 改变平面朝向，n 随之转动",
        "anchor": "start",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-平面的一般方程",
    "xRange": [
      -2.6,
      4.4
    ],
    "yRange": [
      -1.6,
      4.9
    ],
    "caption": "在 yOz 截面内，平面 y+3z=k 是一条直线；法向量 n=(0,1,3) 没有 x 分量，说明平面平行于 x 轴。拖动 k 平移平面：k=0 时直线过原点，对应平面 y+3z=0 通过 x 轴（方程中 D=0）。",
    "params": [
      {
        "key": "k",
        "label": "k（平面 y+3z=k）",
        "min": 0,
        "max": 6,
        "value": 3,
        "step": 0.1
      }
    ],
    "curves": [
      {
        "expr": "(k-x)/3",
        "label": "平面 S：y+3z=k",
        "color": "#1e5c58",
        "width": 2.4
      },
      {
        "expr": "2",
        "label": "z=2（平行 xOy 面）",
        "color": "#285586",
        "dash": true,
        "width": 2
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "4.0",
          "0"
        ],
        "label": "y",
        "labelAt": [
          "3.75",
          "0.3"
        ],
        "arrow": true,
        "color": "#3d4a4e",
        "width": 1.4
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "0",
          "4.0"
        ],
        "label": "z",
        "labelAt": [
          "0.3",
          "3.75"
        ],
        "arrow": true,
        "color": "#3d4a4e",
        "width": 1.4
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "1",
          "3"
        ],
        "label": "n=(0,1,3)",
        "labelAt": [
          "1.25",
          "2.6"
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2.2
      }
    ],
    "circles": [
      {
        "center": [
          0,
          0
        ],
        "r": "0.07",
        "color": "#b07d2b",
        "fill": true,
        "fillOpacity": 1,
        "width": 1
      }
    ],
    "texts": [
      {
        "at": [
          -2.5,
          4.72
        ],
        "text": "yOz 截面：平面 y+3z=k 是一条直线",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -2.5,
          4.38
        ],
        "text": "系数缺 x 项 ⇒ 法向量无 x 分量 ⇒ 平面平行于 x 轴",
        "anchor": "start",
        "size": 11,
        "color": "#6b7473"
      },
      {
        "at": [
          0.2,
          -0.5
        ],
        "text": "x 轴垂直纸面向外 ⊙；k=0 时平面过 x 轴",
        "anchor": "start",
        "size": 12,
        "color": "#b07d2b"
      }
    ]
  },
  {
    "id": "2026-12-17-平面的截距式方程",
    "xRange": [
      -3.3,
      6.9
    ],
    "yRange": [
      -4.9,
      5.0
    ],
    "caption": "截距式 x/a+y/6+z/c=1：平面与三条坐标轴交于 P(a,0,0)、Q(0,6,0)、R(0,0,c)，与原点 O 围成四面体；拖动 a、c 改变截距，注意 c<0 时截距在 z 轴负半轴，分母要带负号，截距不是距离。",
    "params": [
      {
        "key": "a",
        "label": "x 截距 a",
        "min": 1,
        "max": 4,
        "value": 2,
        "step": 0.1
      },
      {
        "key": "c",
        "label": "z 截距 c",
        "min": -4,
        "max": 4,
        "value": -3,
        "step": 0.1
      }
    ],
    "polygons": [
      {
        "points": [
          [
            "-0.55*a",
            "-0.35*a"
          ],
          [
            6,
            0
          ],
          [
            0,
            "c"
          ]
        ],
        "label": "截距平面 PQR",
        "labelAt": [
          "(6-0.55*a)/3",
          "(c-0.35*a)/3"
        ],
        "color": "#285586",
        "fillOpacity": 0.18,
        "strokeOpacity": 0.7,
        "width": 1.8,
        "dash": false
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "-2.42",
          "-1.54"
        ],
        "label": "x",
        "labelAt": [
          "-2.5",
          "-1.15"
        ],
        "arrow": true,
        "color": "#3d4a4e",
        "width": 1.4
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "6.9",
          "0"
        ],
        "label": "y",
        "labelAt": [
          "6.6",
          "0.3"
        ],
        "arrow": true,
        "color": "#3d4a4e",
        "width": 1.4
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "0",
          "4.7"
        ],
        "label": "z",
        "labelAt": [
          "0.3",
          "4.45"
        ],
        "arrow": true,
        "color": "#3d4a4e",
        "width": 1.4
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "0",
          "-4.7"
        ],
        "dash": true,
        "arrow": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "-0.55*a",
          "-0.35*a"
        ],
        "label": "a",
        "labelAt": [
          "-0.275*a-0.25",
          "-0.175*a-0.28"
        ],
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "6",
          "0"
        ],
        "label": "b=6",
        "labelAt": [
          "3",
          "0.3"
        ],
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "0",
          "c"
        ],
        "label": "c",
        "labelAt": [
          "0.3",
          "0.5*c"
        ],
        "color": "#9a3f2d",
        "width": 2.2
      }
    ],
    "circles": [
      {
        "center": [
          "-0.55*a",
          "-0.35*a"
        ],
        "r": "0.055",
        "color": "#9a3f2d",
        "fill": true,
        "fillOpacity": 1,
        "width": 1
      },
      {
        "center": [
          6,
          0
        ],
        "r": "0.055",
        "color": "#9a3f2d",
        "fill": true,
        "fillOpacity": 1,
        "width": 1
      },
      {
        "center": [
          0,
          "c"
        ],
        "r": "0.055",
        "color": "#9a3f2d",
        "fill": true,
        "fillOpacity": 1,
        "width": 1
      }
    ],
    "texts": [
      {
        "at": [
          -3.1,
          4.6
        ],
        "text": "x/a + y/6 + z/c = 1",
        "anchor": "start",
        "size": 14,
        "color": "#1e5c58"
      },
      {
        "at": [
          -3.1,
          4.05
        ],
        "text": "四面体 O-PQR 的体积 V = |abc|/6",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -3.1,
          3.45
        ],
        "text": "c<0 时截距在 z 轴负半轴，分母带负号",
        "anchor": "start",
        "size": 11,
        "color": "#6b7473"
      },
      {
        "at": [
          "-0.55*a-0.55",
          "-0.35*a-0.3"
        ],
        "text": "P(a,0,0)",
        "anchor": "start",
        "size": 12,
        "color": "#9a3f2d"
      },
      {
        "at": [
          5.15,
          0.35
        ],
        "text": "Q(0,6,0)",
        "anchor": "start",
        "size": 12,
        "color": "#9a3f2d"
      },
      {
        "at": [
          0.3,
          "c+0.28"
        ],
        "text": "R(0,0,c)",
        "anchor": "start",
        "size": 12,
        "color": "#9a3f2d"
      }
    ]
  },
  {
    "id": "2026-12-17-两平面的夹角",
    "xRange": [
      -3.2,
      3.2
    ],
    "yRange": [
      -2.4,
      3.0
    ],
    "caption": "用垂直于交线的平面去截两平面，截面内两条直线的夹角就是两平面的夹角 θ。法向量 n₁、n₂ 分别垂直于各自平面，它们之间的夹角等于 θ 或 π−θ；取绝对值后得到 [0,π/2] 内的锐角。拖动 θ 滑块观察张角变化。",
    "params": [
      {
        "key": "th",
        "label": "平面夹角 θ",
        "min": 0.2,
        "max": 1.5,
        "value": 0.785,
        "step": 0.02
      }
    ],
    "paramCurves": [
      {
        "xExpr": "t",
        "yExpr": "0",
        "tRange": [
          -3.0,
          3.0
        ],
        "color": "#285586",
        "samples": 60
      },
      {
        "xExpr": "t*cos(th)",
        "yExpr": "t*sin(th)",
        "tRange": [
          -2.9,
          2.9
        ],
        "color": "#1e5c58",
        "samples": 60
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "0",
          "1.8"
        ],
        "label": "n₁",
        "labelAt": [
          "0.25",
          "1.55"
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "-1.8*sin(th)",
          "1.8*cos(th)"
        ],
        "label": "n₂",
        "labelAt": [
          "-1.8*sin(th)-0.35",
          "1.8*cos(th)+0.15"
        ],
        "arrow": true,
        "color": "#b07d2b",
        "width": 2.2
      }
    ],
    "circles": [
      {
        "center": [
          0,
          0
        ],
        "r": "0.06",
        "color": "#6b7473",
        "fill": true,
        "fillOpacity": 1,
        "width": 1
      }
    ],
    "texts": [
      {
        "at": [
          "1.05*cos(th/2)",
          "1.05*sin(th/2)"
        ],
        "text": "θ",
        "anchor": "middle",
        "size": 15,
        "color": "#1e5c58"
      },
      {
        "at": [
          "2.6",
          "0.22"
        ],
        "text": "S₁",
        "anchor": "start",
        "size": 12,
        "color": "#285586"
      },
      {
        "at": [
          "2.7*cos(th)+0.15",
          "2.7*sin(th)+0.1"
        ],
        "text": "S₂",
        "anchor": "start",
        "size": 12,
        "color": "#1e5c58"
      },
      {
        "at": [
          -3.1,
          2.75
        ],
        "text": "截面内：两平面显示为两条直线，夹角为 θ",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -3.1,
          -2.2
        ],
        "text": "交线 L ⊙ 垂直纸面；法向量 n₁、n₂ 的夹角也为 θ",
        "anchor": "start",
        "size": 12,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-空间直线的一般方程",
    "xRange": [
      -2.8,
      2.7
    ],
    "yRange": [
      -2.4,
      3.0
    ],
    "caption": "把两个平面想象成房间里相交的两面墙：S₁: x=0 与 S₂: y=k 的交线 L 同时满足两个方程。两法向量 n₁、n₂ 都垂直于 L，所以 s=n₁×n₂ 的方向沿 L，即墙角线的方向；拖动 k 平移 S₂，交线随之移动。",
    "params": [
      {
        "key": "k",
        "label": "平面 S₂ 的位置 k",
        "min": -1.2,
        "max": 1.4,
        "value": 0.5,
        "step": 0.05
      }
    ],
    "polygons": [
      {
        "points": [
          [
            -1.44,
            -1.35
          ],
          [
            1.44,
            -1.35
          ],
          [
            1.44,
            1.35
          ],
          [
            -1.44,
            1.35
          ]
        ],
        "label": "S₁: x=0",
        "labelAt": [
          0.7,
          -1.6
        ],
        "color": "#285586",
        "fillOpacity": 0.12,
        "strokeOpacity": 0.5,
        "width": 1.5,
        "dash": false
      },
      {
        "points": [
          [
            "0.9*k+1.1",
            "-0.65"
          ],
          [
            "0.9*k-1.1",
            "-2.05"
          ],
          [
            "0.9*k-1.1",
            "0.65"
          ],
          [
            "0.9*k+1.1",
            "2.05"
          ]
        ],
        "label": "S₂: y=k",
        "labelAt": [
          "0.9*k-1.5",
          "2.35"
        ],
        "color": "#b07d2b",
        "fillOpacity": 0.12,
        "strokeOpacity": 0.5,
        "width": 1.5,
        "dash": false
      }
    ],
    "segments": [
      {
        "from": [
          "0.9*k",
          "-1.5"
        ],
        "to": [
          "0.9*k",
          "1.5"
        ],
        "label": "交线 L",
        "labelAt": [
          "0.9*k+0.3",
          "1.3"
        ],
        "color": "#9a3f2d",
        "width": 2.6
      },
      {
        "from": [
          "0.9*k",
          "0"
        ],
        "to": [
          "0.9*k",
          "1.3"
        ],
        "label": "s = n₁×n₂",
        "labelAt": [
          "0.9*k+0.3",
          "0.85"
        ],
        "arrow": true,
        "color": "#b07d2b",
        "width": 2.2
      },
      {
        "from": [
          "0.9*k",
          "0"
        ],
        "to": [
          "0.9*k-0.66",
          "-0.42"
        ],
        "label": "n₁",
        "labelAt": [
          "0.9*k-0.7",
          "-0.55"
        ],
        "arrow": true,
        "color": "#285586",
        "width": 2.2
      },
      {
        "from": [
          "0.9*k",
          "0"
        ],
        "to": [
          "0.9*k+1.0",
          "0"
        ],
        "label": "n₂",
        "labelAt": [
          "0.9*k+0.65",
          "0.25"
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2.2
      }
    ],
    "circles": [
      {
        "center": [
          "0.9*k",
          "0"
        ],
        "r": "0.05",
        "color": "#6b7473",
        "fill": true,
        "fillOpacity": 1,
        "width": 1
      }
    ],
    "texts": [
      {
        "at": [
          -2.7,
          2.85
        ],
        "text": "两平面方程同时成立 ⇔ 点在交线 L 上",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -2.7,
          -2.3
        ],
        "text": "法向量 n₁、n₂ 都垂直于 L，故 s=n₁×n₂ 沿 L",
        "anchor": "start",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-空间直线的对称式方程与参数方程",
    "xRange": [
      -2.2,
      3.5
    ],
    "yRange": [
      -3.2,
      6.5
    ],
    "caption": "投影到 xOz 平面（y 不变）：点 M₀ 沿方向 s=(1,0,2) 走 t 步到 M=M₀+t s；x 与 z 的位移始终按 1:2 同比例，对称式 (x−x₀)/1=(z−z₀)/2。拖动 t 或 M。",
    "params": [
      {
        "key": "t0",
        "label": "参数 t",
        "min": -1.5,
        "max": 3,
        "value": 2,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "t",
        "yExpr": "2*t",
        "tRange": [
          -1.6,
          3.2
        ],
        "label": "直线 L（xOz 投影）",
        "color": "#285586",
        "samples": 200
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "t0",
          "2*t0"
        ],
        "label": "t·s",
        "labelAt": [
          "t0/2",
          "t0"
        ],
        "arrow": true,
        "dash": false,
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          1,
          2
        ],
        "label": "s=(1,0,2)",
        "labelAt": [
          0.9,
          1.0
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "t0",
          0
        ],
        "label": "Δx=t",
        "labelAt": [
          "t0/2",
          -0.35
        ],
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          "t0",
          0
        ],
        "to": [
          "t0",
          "2*t0"
        ],
        "label": "Δz=2t",
        "labelAt": [
          "t0+0.35",
          "t0"
        ],
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      }
    ],
    "points": [
      {
        "x": 0,
        "y": 0,
        "label": "M₀",
        "draggable": false,
        "color": "#9a3f2d"
      },
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "M",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "texts": [
      {
        "at": [
          0.6,
          6.0
        ],
        "text": "x、y、z 位移按 s 的分量 1:0:2 同比例",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-两直线夹角",
    "xRange": [
      -2.6,
      2.6
    ],
    "yRange": [
      -2.4,
      2.7
    ],
    "caption": "两直线的方向向量平移到同一起点 O：s₁ 固定，s₂ 随 φ 转动。两箭头张成钝角时取反向 −s₂ 的补角，所以两直线夹角 φ∈[0,π/2]。拖动方向角 φ。",
    "params": [
      {
        "key": "phi",
        "label": "方向角 φ",
        "min": 0,
        "max": 3.1416,
        "value": 1.0,
        "step": 0.01
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "2*cos(phi)",
          "2*sin(phi)"
        ],
        "arrow": true,
        "label": "s₂",
        "labelAt": [
          "2.25*cos(phi)",
          "2.25*sin(phi)"
        ],
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "-2*cos(phi)",
          "-2*sin(phi)"
        ],
        "arrow": true,
        "dash": true,
        "label": "−s₂",
        "labelAt": [
          "-2.2*cos(phi)",
          "-2.2*sin(phi)"
        ],
        "color": "#9a3f2d",
        "width": 1.3
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          1,
          1.732
        ],
        "arrow": true,
        "label": "s₁",
        "labelAt": [
          1.18,
          1.95
        ],
        "color": "#1e5c58",
        "width": 2.4
      }
    ],
    "paramCurves": [
      {
        "xExpr": "0.85*cos(t)",
        "yExpr": "0.85*sin(t)",
        "tRange": [
          0,
          3.1416
        ],
        "label": "",
        "color": "#6b7473",
        "samples": 120
      }
    ],
    "points": [
      {
        "x": 0,
        "y": 0,
        "label": "O",
        "draggable": false,
        "color": "#6b7473"
      }
    ],
    "texts": [
      {
        "at": [
          "1.15*cos(phi/2)",
          "1.15*sin(phi/2)"
        ],
        "text": "φ",
        "anchor": "middle",
        "size": 13,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -1.9,
          2.3
        ],
        "text": "两直线夹角 = min(φ, π−φ)",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-直线与平面的夹角",
    "xRange": [
      -3,
      3
    ],
    "yRange": [
      -1.6,
      2.8
    ],
    "caption": "直线 L 与平面 π 交于 O，L′ 是 L 在平面上的投影，线面角 φ=∠(L,L′)；方向向量 s 与法向量 n 的夹角为 90°−φ，所以 sin φ=|s·n|/(|s||n|)。拖动 φ 观察投影与垂线。",
    "params": [
      {
        "key": "phi",
        "label": "线面角 φ",
        "min": 0.05,
        "max": 1.5,
        "value": 0.6,
        "step": 0.01
      }
    ],
    "hlines": [
      {
        "y": 0,
        "label": "平面 π（截面）",
        "color": "#6b7473"
      }
    ],
    "paramCurves": [
      {
        "xExpr": "t*cos(phi)",
        "yExpr": "t*sin(phi)",
        "tRange": [
          -2.6,
          2.6
        ],
        "label": "直线 L",
        "color": "#1e5c58",
        "samples": 200
      },
      {
        "xExpr": "0.85*cos(t)",
        "yExpr": "0.85*sin(t)",
        "tRange": [
          0,
          1.5708
        ],
        "label": "",
        "color": "#6b7473",
        "samples": 120,
        "dash": true
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "2*cos(phi)",
          "2*sin(phi)"
        ],
        "arrow": true,
        "label": "s",
        "labelAt": [
          "2.15*cos(phi)",
          "2.15*sin(phi)+0.12"
        ],
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "2*cos(phi)",
          0
        ],
        "arrow": true,
        "label": "L′",
        "labelAt": [
          "1.1*cos(phi)",
          -0.2
        ],
        "color": "#285586",
        "width": 1.8
      },
      {
        "from": [
          "2*cos(phi)",
          "2*sin(phi)"
        ],
        "to": [
          "2*cos(phi)",
          0
        ],
        "dash": true,
        "label": "垂线",
        "labelAt": [
          "2*cos(phi)+0.35",
          "sin(phi)"
        ],
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          0,
          1.5
        ],
        "arrow": true,
        "label": "n",
        "labelAt": [
          0.22,
          1.3
        ],
        "color": "#b07d2b",
        "width": 2
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "t": 2,
        "label": "P",
        "draggable": false,
        "color": "#9a3f2d"
      },
      {
        "x": 0,
        "y": 0,
        "label": "O",
        "draggable": false,
        "color": "#6b7473"
      }
    ],
    "texts": [
      {
        "at": [
          "0.95*cos(phi/2)",
          "0.95*sin(phi/2)+0.02"
        ],
        "text": "φ",
        "anchor": "start",
        "size": 13,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -2.9,
          2.55
        ],
        "text": "sin φ = |cos⟨s,n⟩|",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-平面束",
    "xRange": [
      -3.2,
      3.2
    ],
    "yRange": [
      -3.2,
      3.2
    ],
    "caption": "垂直于书脊 L 的截面上，过 L 的每个平面就是一条过 O 的直线，随 λ 转动；过 L 且垂直已知平面 π（水平线）的那一页是唯一的，即竖直的 θ=90°。拖动 θ 翻书页。",
    "params": [
      {
        "key": "theta",
        "label": "书页转角 θ",
        "min": 0,
        "max": 3.1416,
        "value": 0.6,
        "step": 0.01
      }
    ],
    "paramCurves": [
      {
        "xExpr": "t*cos(0.2)",
        "yExpr": "t*sin(0.2)",
        "tRange": [
          -3.1,
          3.1
        ],
        "label": "页 λ₁",
        "color": "#6b7473",
        "samples": 120,
        "dash": true
      },
      {
        "xExpr": "t*cos(2.2)",
        "yExpr": "t*sin(2.2)",
        "tRange": [
          -3.1,
          3.1
        ],
        "label": "页 λ₂",
        "color": "#6b7473",
        "samples": 120,
        "dash": true
      },
      {
        "xExpr": "t*cos(theta)",
        "yExpr": "t*sin(theta)",
        "tRange": [
          -3.1,
          3.1
        ],
        "label": "当前页（λ）",
        "color": "#9a3f2d",
        "samples": 120,
        "width": 2.6
      }
    ],
    "hlines": [
      {
        "y": 0,
        "label": "已知平面 π（截面）",
        "color": "#285586"
      }
    ],
    "vlines": [
      {
        "x": 0,
        "label": "垂直页（θ=90°）",
        "color": "#1e5c58"
      }
    ],
    "points": [
      {
        "x": 0,
        "y": 0,
        "label": "O（书脊 L）",
        "draggable": false,
        "color": "#9a3f2d"
      }
    ],
    "texts": [
      {
        "at": [
          0,
          2.95
        ],
        "text": "过 L 的平面束：每页 = 截面上过 O 的一条直线",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-曲面与空间曲线方程",
    "xRange": [
      -2.6,
      2.6
    ],
    "yRange": [
      -2.4,
      2.4
    ],
    "caption": "球面 x²+y²+z²=4 与平面 z=h 的交线：xOz 截面中球面是圆、平面是水平线，弦两端点即交线圆上的点，交线圆半径 √(4−h²)（图中用压扁椭圆表示该水平圆）。拖动 h。",
    "params": [
      {
        "key": "h",
        "label": "截面高度 h",
        "min": -1.8,
        "max": 1.8,
        "value": 1,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "2*cos(t)",
        "yExpr": "2*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "球面 S₁ 的 xOz 截面：x²+z²=4",
        "color": "#1e5c58",
        "samples": 300,
        "width": 2.6
      },
      {
        "xExpr": "sqrt(4-h**2)*cos(t)",
        "yExpr": "h+0.25*sqrt(4-h**2)*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "交线 C：平面 z=h 上的圆",
        "color": "#9a3f2d",
        "samples": 300,
        "width": 2.2
      }
    ],
    "segments": [
      {
        "from": [
          -2.2,
          "h"
        ],
        "to": [
          2.2,
          "h"
        ],
        "label": "平面 z=h",
        "labelAt": [
          -1.65,
          "h+0.22"
        ],
        "color": "#285586",
        "width": 1.2
      },
      {
        "from": [
          "-sqrt(4-h**2)",
          "h"
        ],
        "to": [
          "sqrt(4-h**2)",
          "h"
        ],
        "label": "",
        "labelAt": [
          0,
          "h-0.3"
        ],
        "dash": true,
        "color": "#9a3f2d",
        "width": 1.4
      }
    ],
    "texts": [
      {
        "at": [
          0,
          -2.2
        ],
        "text": "交线圆半径 √(4−h²)",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-球面",
    "xRange": [
      -3.4,
      3.4
    ],
    "yRange": [
      -3.4,
      3.4
    ],
    "caption": "球面 |OM|=R：xOz 截面中球面是半径为 R 的圆；水平平面 z=h 截得圆半径 √(R²−h²)，|h|=R 时退化为一点。拖动 R、h 观察截面圆的大小变化。",
    "params": [
      {
        "key": "R",
        "label": "半径 R",
        "min": 1.6,
        "max": 3,
        "value": 2,
        "step": 0.05
      },
      {
        "key": "h",
        "label": "截面高度 h",
        "min": -1.4,
        "max": 1.4,
        "value": 1,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "R*cos(t)",
        "yExpr": "R*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "球面（xOz 截面圆）",
        "color": "#1e5c58",
        "samples": 300,
        "width": 2.6
      },
      {
        "xExpr": "sqrt(R**2-h**2)*cos(t)",
        "yExpr": "h+0.25*sqrt(R**2-h**2)*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "截面圆 z=h",
        "color": "#9a3f2d",
        "samples": 300,
        "width": 2.2
      }
    ],
    "segments": [
      {
        "from": [
          -3.2,
          "h"
        ],
        "to": [
          3.2,
          "h"
        ],
        "dash": true,
        "label": "平面 z=h",
        "labelAt": [
          -2.5,
          "h+0.2"
        ],
        "color": "#285586",
        "width": 1.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "sqrt(R**2-h**2)",
          "h"
        ],
        "label": "R",
        "labelAt": [
          "0.58*sqrt(R**2-h**2)",
          "0.72*h+0.12"
        ],
        "color": "#b07d2b",
        "width": 2.2
      }
    ],
    "points": [
      {
        "x": 0,
        "y": 0,
        "label": "O",
        "draggable": false,
        "color": "#6b7473"
      }
    ],
    "texts": [
      {
        "at": [
          0,
          -3.15
        ],
        "text": "截面圆半径 √(R²−h²)，|h|=R 时退化为一点",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-旋转曲面",
    "xRange": [
      -1.9,
      1.9
    ],
    "yRange": [
      -3.4,
      3.8
    ],
    "caption": "母线 z=2y（在 yOz 面内）绕 z 轴旋转成圆锥面 x²+y²=(z/2)²；水平截面 z=z₀ 是圆，半径 |z₀|/2 随高度线性增大。拖动 z₀ 观察截面圆（图中为压扁椭圆）。",
    "params": [
      {
        "key": "z0",
        "label": "截面高度 z₀",
        "min": 0.2,
        "max": 3,
        "value": 2,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "2*x",
        "label": "母线 z=2y",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "-2*x",
        "label": "对称母线 z=−2y",
        "color": "#1e5c58",
        "dash": true,
        "width": 1.8
      }
    ],
    "paramCurves": [
      {
        "xExpr": "(z0/2)*cos(t)",
        "yExpr": "z0+0.3*(z0/2)*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "水平截面圆（半径 z₀/2）",
        "color": "#9a3f2d",
        "samples": 300,
        "width": 2.2
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "z0/2",
          "z0"
        ],
        "label": "母线",
        "labelAt": [
          "z0/4+0.18",
          "z0/2"
        ],
        "color": "#b07d2b",
        "width": 1.4,
        "dash": true
      }
    ],
    "points": [
      {
        "x": 0,
        "y": 0,
        "label": "O",
        "draggable": false,
        "color": "#6b7473"
      }
    ],
    "texts": [
      {
        "at": [
          0,
          3.55
        ],
        "text": "绕 z 轴旋转：z=z₀ 处截面为圆",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-柱面",
    "xRange": [
      -1.7,
      1.7
    ],
    "yRange": [
      -2.8,
      3.0
    ],
    "caption": "圆柱面 x²+y²=1 的方程不含 z，z 可任意取值：同一高度 z=h 的水平截面都是同一个单位圆（图中为压扁椭圆），母线平行 z 轴。拖动 h 上下移动截面圆。",
    "params": [
      {
        "key": "h",
        "label": "高度 h",
        "min": -2,
        "max": 2,
        "value": 0.8,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "cos(t)",
        "yExpr": "h+0.3*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "截面 z=h：单位圆",
        "color": "#9a3f2d",
        "samples": 300,
        "width": 2.4
      },
      {
        "xExpr": "cos(t)",
        "yExpr": "2.2+0.3*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "",
        "color": "#6b7473",
        "samples": 200,
        "dash": true,
        "width": 1
      },
      {
        "xExpr": "cos(t)",
        "yExpr": "-2.2+0.3*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "",
        "color": "#6b7473",
        "samples": 200,
        "dash": true,
        "width": 1
      }
    ],
    "vlines": [
      {
        "x": -1,
        "label": "母线 x=−1",
        "color": "#1e5c58"
      },
      {
        "x": 1,
        "label": "母线 x=1",
        "color": "#1e5c58"
      }
    ],
    "texts": [
      {
        "at": [
          0,
          2.75
        ],
        "text": "缺 z：z 任意，各水平截面都是 x²+y²=1",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-二次曲面",
    "xRange": [
      -2.6,
      2.6
    ],
    "yRange": [
      -2.8,
      2.8
    ],
    "caption": "单叶双曲面 x²+y²−z²=1：水平截面 z=h 是半径 √(1+h²) 的圆，h=0 时腰部最细（半径 1），|h| 越大截面越粗。拖动 h 观察“沙漏”形截痕。",
    "params": [
      {
        "key": "h",
        "label": "截面高度 h",
        "min": -2,
        "max": 2,
        "value": 1,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "sqrt(1+x**2)",
        "label": "单叶双曲面（xOz 截面）",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "-sqrt(1+x**2)",
        "label": "",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "paramCurves": [
      {
        "xExpr": "sqrt(1+h**2)*cos(t)",
        "yExpr": "h+0.25*sqrt(1+h**2)*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "截面圆（半径 √(1+h²)）",
        "color": "#9a3f2d",
        "samples": 300,
        "width": 2.2
      }
    ],
    "segments": [
      {
        "from": [
          -1,
          0
        ],
        "to": [
          1,
          0
        ],
        "label": "腰部 z=0：半径 1",
        "labelAt": [
          0,
          -0.35
        ],
        "color": "#b07d2b",
        "width": 2
      }
    ],
    "texts": [
      {
        "at": [
          0,
          2.55
        ],
        "text": "水平截面半径 √(1+h²)，h=0 时最小",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-空间曲线的一般方程",
    "xRange": [
      -1.9,
      1.9
    ],
    "yRange": [
      -0.3,
      4.2
    ],
    "caption": "圆柱面 x²+y²=1（侧视为母线 x=±1）与斜平面 2x+3z=k 的交线是椭圆；它在 xOy 面的投影恒为圆 x²+y²=1，在 xOz 面内的投影落在平面直线上。拖动 k 移动平面。",
    "params": [
      {
        "key": "k",
        "label": "平面参数 k",
        "min": 3,
        "max": 8,
        "value": 6,
        "step": 0.1
      }
    ],
    "curves": [
      {
        "expr": "(k-2*x)/3",
        "label": "平面 2x+3z=k（xOz 截面）",
        "color": "#285586",
        "width": 2.2
      }
    ],
    "vlines": [
      {
        "x": -1,
        "label": "母线 x=−1",
        "color": "#1e5c58"
      },
      {
        "x": 1,
        "label": "母线 x=1",
        "color": "#1e5c58"
      }
    ],
    "segments": [
      {
        "from": [
          -1,
          "(k+2)/3"
        ],
        "to": [
          1,
          "(k-2)/3"
        ],
        "label": "交线 Γ 的侧面投影",
        "labelAt": [
          0,
          "k/3-0.25"
        ],
        "color": "#9a3f2d",
        "width": 3
      }
    ],
    "texts": [
      {
        "at": [
          -1.75,
          4.0
        ],
        "text": "投影到 xOy 面：圆 x²+y²=1",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-空间曲线的参数方程",
    "xRange": [
      -1.9,
      1.9
    ],
    "yRange": [
      -0.8,
      7.2
    ],
    "caption": "圆柱螺旋线 x=a cos t，y=a sin t，z=bt（图中取 b=0.5，用斜投影示意）：t 每增加 2π，点绕 z 轴转一圈、高度增加 2πb；去掉 z 后投影为圆 x²+y²=a²。拖动 t₀ 或 a。",
    "params": [
      {
        "key": "a",
        "label": "圆柱半径 a",
        "min": 0.4,
        "max": 1.5,
        "value": 1,
        "step": 0.05
      },
      {
        "key": "t0",
        "label": "参数 t₀",
        "min": 0,
        "max": 12.566,
        "value": 3,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "a*cos(t)+0.45*a*sin(t)",
        "yExpr": "0.5*t+0.3*a*sin(t)",
        "tRange": [
          0,
          12.566
        ],
        "label": "螺旋线（空间示意）",
        "color": "#1e5c58",
        "samples": 400,
        "width": 2.6
      },
      {
        "xExpr": "a*cos(t)+0.45*a*sin(t)",
        "yExpr": "0.3*a*sin(t)",
        "tRange": [
          0,
          12.566
        ],
        "label": "xOy 面投影：圆 x²+y²=a²",
        "color": "#285586",
        "samples": 400,
        "width": 2
      }
    ],
    "hlines": [
      {
        "y": 0,
        "label": "z=0（xOy 面）",
        "color": "#6b7473"
      }
    ],
    "segments": [
      {
        "from": [
          "a*cos(t0)+0.45*a*sin(t0)",
          "0.3*a*sin(t0)"
        ],
        "to": [
          "a*cos(t0)+0.45*a*sin(t0)",
          "0.5*t0+0.3*a*sin(t0)"
        ],
        "dash": true,
        "label": "z=bt",
        "labelAt": [
          "a*cos(t0)+0.45*a*sin(t0)+0.25",
          "0.25*t0+0.3*a*sin(t0)"
        ],
        "color": "#b07d2b",
        "width": 1.4
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P",
        "draggable": true,
        "color": "#9a3f2d"
      },
      {
        "paramCurve": 1,
        "tParam": "t0",
        "label": "P′",
        "draggable": true,
        "color": "#285586"
      }
    ],
    "texts": [
      {
        "at": [
          -1.75,
          6.75
        ],
        "text": "t 每增加 2π，绕轴一圈、高度增加 2πb",
        "anchor": "start",
        "size": 11,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-空间曲线在坐标面上的投影",
    "xRange": [
      -1.3,
      1.4
    ],
    "yRange": [
      -0.5,
      1.4
    ],
    "caption": "两球面 x²+y²+z²=1 与 x²+(y−1)²+(z−1)²=1 的交线 Γ 是空间圆；沿 z 方向投影到 xOy 面，消去 z 得椭圆 x²+2(y−1/2)²=1/2（z=0）。拖动 t₀ 看铁丝上的点与地面影子。",
    "params": [
      {
        "key": "t0",
        "label": "参数 t₀",
        "min": 0,
        "max": 6.2832,
        "value": 4,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "cos(t)/sqrt(2)+0.45*(0.5+0.5*sin(t))",
        "yExpr": "0.25*(0.5+0.5*sin(t))",
        "tRange": [
          0,
          6.2832
        ],
        "label": "投影曲线（椭圆，z=0）",
        "color": "#b07d2b",
        "samples": 300,
        "width": 2.6
      },
      {
        "xExpr": "cos(t)/sqrt(2)+0.45*(0.5+0.5*sin(t))",
        "yExpr": "0.5-0.5*sin(t)+0.25*(0.5+0.5*sin(t))",
        "tRange": [
          0,
          6.2832
        ],
        "label": "空间曲线 Γ（两球面交线）",
        "color": "#285586",
        "samples": 300,
        "width": 2.4
      }
    ],
    "segments": [
      {
        "from": [
          "cos(t0)/sqrt(2)+0.45*(0.5+0.5*sin(t0))",
          "0.25*(0.5+0.5*sin(t0))"
        ],
        "to": [
          "cos(t0)/sqrt(2)+0.45*(0.5+0.5*sin(t0))",
          "0.5-0.5*sin(t0)+0.25*(0.5+0.5*sin(t0))"
        ],
        "dash": true,
        "label": "光（沿 z）",
        "labelAt": [
          "cos(t0)/sqrt(2)+0.45*(0.5+0.5*sin(t0))+0.22",
          "0.375-0.125*sin(t0)"
        ],
        "color": "#6b7473",
        "width": 1.2
      }
    ],
    "points": [
      {
        "paramCurve": 1,
        "tParam": "t0",
        "label": "P",
        "draggable": true,
        "color": "#285586"
      },
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P′",
        "draggable": true,
        "color": "#b07d2b"
      }
    ],
    "texts": [
      {
        "at": [
          -1.25,
          -0.33
        ],
        "text": "xOy 面（地面）：影子为椭圆",
        "anchor": "start",
        "size": 11,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-平面点集及相关概念",
    "xRange": [
      -3.8,
      3.8
    ],
    "yRange": [
      -3.5,
      3.5
    ],
    "caption": "圆环 E={(x,y) | 1<x²+y²≤4}：拖动 P、调节邻域半径 δ，观察邻域 U(P,δ) 是否整个落在 E 内、是否碰到边界；外圆 r=2 上的边界点属于 E，内圆 r=1 上的边界点不属于 E，r=3 的圆盘把 E 整个盖住，所以 E 有界。",
    "params": [
      {
        "key": "p",
        "label": "P 的横坐标",
        "min": 0,
        "max": 2.6,
        "value": 1.5,
        "step": 0.05
      },
      {
        "key": "d",
        "label": "邻域半径 δ",
        "min": 0.15,
        "max": 1.2,
        "value": 0.35,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "0",
        "label": "x 轴（P 沿此移动）",
        "color": "#6b7473",
        "dash": true,
        "width": 1.2
      }
    ],
    "circles": [
      {
        "center": [
          0,
          0
        ],
        "r": 2,
        "label": "外圆 r=2（属于 E）",
        "labelAt": [
          0,
          2.22
        ],
        "color": "#1e5c58",
        "fill": false,
        "width": 2.2
      },
      {
        "center": [
          0,
          0
        ],
        "r": 1,
        "label": "内圆 r=1（不属于 E）",
        "labelAt": [
          0,
          1.28
        ],
        "color": "#9a3f2d",
        "dash": true,
        "fill": false,
        "width": 2.0
      },
      {
        "center": [
          0,
          0
        ],
        "r": 3,
        "label": "r=3",
        "labelAt": [
          2.3,
          1.95
        ],
        "color": "#6b7473",
        "dash": true,
        "fill": false,
        "width": 1.5
      },
      {
        "center": [
          "p",
          "0"
        ],
        "r": "d",
        "label": "U(P,δ)",
        "labelAt": [
          "p",
          "d+0.18"
        ],
        "color": "#b07d2b",
        "fill": true,
        "fillOpacity": 0.18,
        "width": 1.8
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "p",
        "label": "P",
        "draggable": true,
        "color": "#b07d2b"
      },
      {
        "x": 0,
        "y": 0,
        "label": "O 外点",
        "draggable": false,
        "hollow": true,
        "color": "#6b7473"
      }
    ],
    "texts": [
      {
        "at": [
          0,
          3.22
        ],
        "text": "外圆 r=2 的边界点属于 E，内圆 r=1 的边界点不属于 E",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          -3.2
        ],
        "text": "E = {(x,y) | 1 < x²+y² ≤ 4}，整体落在半径 3 的圆盘内",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-多元函数概念",
    "xRange": [
      -2.55,
      2.55
    ],
    "yRange": [
      -0.6,
      2.95
    ],
    "caption": "z=√(4−x²−y²)：定义域是 xOy 面内圆盘 x²+y²≤4；取截面 y=0 得 z=√(4−x²)，是半径 2 的上半圆。拖动 P，O 到 P 的距离恒为 2，P 的高度就是曲面上的 z，最高点在 (0,0,2)。",
    "params": [
      {
        "key": "t0",
        "label": "P 的位置角 t",
        "min": 0.15,
        "max": 2.95,
        "value": 1.0,
        "step": 0.02
      }
    ],
    "paramCurves": [
      {
        "xExpr": "2*cos(t)",
        "yExpr": "2*sin(t)",
        "tRange": [
          0,
          3.1416
        ],
        "label": "截面 y=0：z=√(4−x²)",
        "color": "#1e5c58",
        "samples": 240
      }
    ],
    "circles": [
      {
        "center": [
          0,
          0
        ],
        "r": 2,
        "label": "x²+z²=4（半径恒为 2）",
        "labelAt": [
          1.45,
          1.5
        ],
        "color": "#285586",
        "dash": true,
        "fill": false,
        "width": 1.6
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P",
        "draggable": true,
        "color": "#9a3f2d"
      },
      {
        "x": 0,
        "y": 2,
        "label": "最高点 (0,0,2)",
        "draggable": false,
        "color": "#b07d2b"
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "2*cos(t0)",
          "2*sin(t0)"
        ],
        "label": "2",
        "labelAt": [
          "cos(t0)",
          "sin(t0)"
        ],
        "color": "#285586",
        "width": 1.6
      },
      {
        "from": [
          "2*cos(t0)",
          0
        ],
        "to": [
          "2*cos(t0)",
          "2*sin(t0)"
        ],
        "label": "z",
        "labelAt": [
          "2*cos(t0)+0.16",
          "sin(t0)"
        ],
        "color": "#b07d2b",
        "width": 1.4
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "2*cos(t0)",
          0
        ],
        "label": "x",
        "labelAt": [
          "cos(t0)",
          -0.18
        ],
        "color": "#6b7473",
        "width": 1.3,
        "dash": true
      }
    ],
    "texts": [
      {
        "at": [
          0,
          2.78
        ],
        "text": "截面 y=0：定义域 −2≤x≤2，曲面高度 z=√(4−x²)",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          -0.48
        ],
        "text": "原点到曲面上任一点的距离恒为 2（球面半径）",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-多元函数极限计算",
    "xRange": [
      -4.4,
      4.4
    ],
    "yRange": [
      -0.85,
      0.85
    ],
    "caption": "f(x,y)=xy/(x²+y²) 沿直线 y=kx 趋近原点时 f→k/(1+k²)：k=1 得 1/2，k=−1 得 −1/2，k=0 得 0。拖动 P 改变方向斜率 k，极限值随方向改变，所以二重极限不存在。",
    "params": [
      {
        "key": "k",
        "label": "k（路径 y=kx）",
        "min": -4,
        "max": 4,
        "value": 1,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "x/(1+x**2)",
        "label": "极限值 φ(k)=k/(1+k²)（横轴为 k）",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "hlines": [
      {
        "y": 0,
        "label": "φ=0",
        "color": "#6b7473"
      },
      {
        "y": 0.5,
        "label": "1/2",
        "color": "#b07d2b"
      },
      {
        "y": -0.5,
        "label": "−1/2",
        "color": "#b07d2b"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "k",
        "label": "P",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          "k",
          0
        ],
        "to": [
          "k",
          "k/(1+k**2)"
        ],
        "label": "k/(1+k²)",
        "labelAt": [
          "k+0.4",
          "k/(1+k**2)/2"
        ],
        "color": "#9a3f2d",
        "width": 1.6
      }
    ],
    "texts": [
      {
        "at": [
          0,
          0.76
        ],
        "text": "沿 y=kx：f(x,kx)=kx²/((1+k²)x²)=k/(1+k²)",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          -0.76
        ],
        "text": "不同方向 k 得到不同的极限值 ⇒ 二重极限不存在",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-偏导数的定义",
    "xRange": [
      -0.2,
      2.35
    ],
    "yRange": [
      -0.6,
      11.2
    ],
    "caption": "f(x,y)=x²y 在 (1,2) 处对 x 的偏导：固定 y=2，曲面被截成 z=2x²。A 对应 x=1（空间点 (1,2,2)），B 的横坐标为 1+Δx。拖动滑块或 B：Δx→0 时割线 AB 趋于切线，割线斜率 Δz/Δx=4+2Δx→4=f_x(1,2)。",
    "params": [
      {
        "key": "xh",
        "label": "B 的横坐标 x = 1+Δx",
        "min": 0.15,
        "max": 2.2,
        "value": 1.7,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "2*x**2",
        "label": "截面 y=2：z=2x²",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "2 + 2*(xh+1)*(x-1)",
        "label": "割线 AB（斜率 Δz/Δx）",
        "color": "#285586",
        "width": 1.8
      },
      {
        "expr": "0",
        "label": "z=0",
        "color": "#6b7473",
        "width": 1.0
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 1,
        "label": "A（空间点 (1,2,2)）",
        "draggable": false,
        "tangent": true,
        "color": "#9a3f2d"
      },
      {
        "curve": 0,
        "xParam": "xh",
        "label": "B",
        "draggable": true,
        "color": "#285586"
      }
    ],
    "segments": [
      {
        "from": [
          1,
          2
        ],
        "to": [
          "xh",
          2
        ],
        "label": "Δx",
        "labelAt": [
          "(1+xh)/2",
          1.78
        ],
        "color": "#285586",
        "width": 1.4
      },
      {
        "from": [
          "xh",
          2
        ],
        "to": [
          "xh",
          "2*xh**2"
        ],
        "label": "Δz",
        "labelAt": [
          "xh+0.16",
          "(2+2*xh**2)/2"
        ],
        "color": "#9a3f2d",
        "width": 1.4
      }
    ],
    "texts": [
      {
        "at": [
          1.15,
          10.5
        ],
        "text": "Δz/Δx = [2(1+Δx)²−2]/Δx = 4+2Δx → 4",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-偏导数的几何意义",
    "xRange": [
      -5,
      5
    ],
    "yRange": [
      -0.8,
      13
    ],
    "caption": "z=(x²+y²)/4：用竖直平面 y=y₀ 截曲面，截线在 (x,z) 平面内是 z=(x²+y₀²)/4。拖动 x₀ 移动切点 M，切线斜率就是 f_x=x₀/2；拖动 y₀ 改变截面，截线整体上下平移，但同一 x₀ 处斜率不变。取 y₀=4、x₀=2 时斜率为 1，倾角 45°。",
    "params": [
      {
        "key": "y0",
        "label": "截面 y₀",
        "min": -5,
        "max": 5,
        "value": 4,
        "step": 0.1
      },
      {
        "key": "x0",
        "label": "切点横坐标 x₀",
        "min": -3.6,
        "max": 3.6,
        "value": 2,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "(x**2+y0**2)/4",
        "label": "截面 y=y₀：z=(x²+y₀²)/4",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "M",
        "draggable": true,
        "tangent": true,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          "x0",
          "(x0**2+y0**2)/4"
        ],
        "to": [
          "x0+1",
          "(x0**2+y0**2)/4"
        ],
        "label": "1",
        "labelAt": [
          "x0+0.5",
          "(x0**2+y0**2)/4-0.45"
        ],
        "color": "#285586",
        "width": 1.4
      },
      {
        "from": [
          "x0+1",
          "(x0**2+y0**2)/4"
        ],
        "to": [
          "x0+1",
          "(x0**2+y0**2)/4+x0/2"
        ],
        "label": "f_x = x₀/2",
        "labelAt": [
          "x0+1.15",
          "(x0**2+y0**2)/4+x0/4"
        ],
        "color": "#285586",
        "width": 1.4
      }
    ],
    "hlines": [
      {
        "y": 0,
        "color": "#6b7473"
      }
    ],
    "texts": [
      {
        "at": [
          0,
          12.35
        ],
        "text": "截面 y=y₀：z=(x²+y₀²)/4，M 处切线斜率 = f_x(x₀,y₀) = x₀/2",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          -0.55
        ],
        "text": "取 y₀=4、x₀=2：斜率 1，切线倾角 α=π/4",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-高阶偏导数",
    "xRange": [
      -2.2,
      2.2
    ],
    "yRange": [
      -5.2,
      5.4
    ],
    "caption": "鞍面 z=x²−y² 的两条坐标截线：沿 x 方向是 z=x²，f_xx=2>0，曲线向上凹像碗底；沿 y 方向是 z=−y²，f_yy=−2<0，曲线向下凹像帽顶；f_xy=0。拖动 P、Q 看两个方向切线斜率的变化率截然不同，原点不是极值点。",
    "curves": [
      {
        "expr": "x**2",
        "label": "沿 x 方向截线：z=x²（f_xx=2>0）",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "-(x**2)",
        "label": "沿 y 方向截线：z=−y²（f_yy=−2<0）",
        "color": "#9a3f2d",
        "width": 2.6
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 1.2,
        "label": "P：斜率 2x",
        "draggable": true,
        "tangent": true,
        "color": "#1e5c58"
      },
      {
        "curve": 1,
        "x": 1.2,
        "label": "Q：斜率 −2y",
        "draggable": true,
        "tangent": true,
        "color": "#9a3f2d"
      }
    ],
    "hlines": [
      {
        "y": 0,
        "label": "z=0",
        "color": "#6b7473"
      }
    ],
    "texts": [
      {
        "at": [
          0,
          5.0
        ],
        "text": "z=x²−y²：f_xx=2>0，f_yy=−2<0，f_xy=0",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          -5.0
        ],
        "text": "x 方向像碗底，y 方向像帽顶 → 原点是马鞍的鞍点",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-偏导数的计算",
    "xRange": [
      -0.4,
      2.5
    ],
    "yRange": [
      -1,
      12.6
    ],
    "caption": "z=x²y 在 (1,2)：固定 y=2 得截线 z=2x²，在 x=1 处切线斜率 f_x=4；固定 x=1 得截线 z=y（图中横轴读作 y），在 y=2 处切线斜率 f_y=1。拖动 A、B 或滑块，体会“先固定另一个变量，再按一元函数求导”的先代后求。",
    "params": [
      {
        "key": "x0",
        "label": "A 的横坐标 x",
        "min": 0.2,
        "max": 2.2,
        "value": 1,
        "step": 0.05
      },
      {
        "key": "y0",
        "label": "B 的横坐标 y",
        "min": 0.4,
        "max": 2.4,
        "value": 2,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "2*x**2",
        "label": "截面 y=2：z=2x²",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "x",
        "label": "截面 x=1：z=y（横轴读作 y）",
        "color": "#285586",
        "dash": true,
        "width": 2.2
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "A",
        "draggable": true,
        "tangent": true,
        "color": "#1e5c58"
      },
      {
        "curve": 1,
        "xParam": "y0",
        "label": "B",
        "draggable": true,
        "tangent": true,
        "color": "#285586"
      }
    ],
    "hlines": [
      {
        "y": 0,
        "color": "#6b7473"
      }
    ],
    "texts": [
      {
        "at": [
          1.25,
          12.0
        ],
        "text": "先代后求：y=2 → z=2x²；x=1 → z=y",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          1.25,
          11.3
        ],
        "text": "A 在 x=1 处：f_x=4；B 在 y=2 处：f_y=1",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-全微分的定义",
    "xRange": [
      -0.35,
      4.9
    ],
    "yRange": [
      -1.65,
      3.95
    ],
    "caption": "S=xy：长 x=3、宽 y=2 的矩形各增加 Δx、Δy 后，面积增量 ΔS=yΔx+xΔy+ΔxΔy。两条长条 yΔx、xΔy 是一次项，就是全微分 dS=y dx+x dy；角上小矩形 ΔxΔy 是 o(ρ)。拖动 Δx、Δy，看小矩形相对两条长条越来越小。",
    "params": [
      {
        "key": "dx",
        "label": "长增量 Δx",
        "min": 0.15,
        "max": 1.5,
        "value": 0.8,
        "step": 0.05
      },
      {
        "key": "dy",
        "label": "宽增量 Δy",
        "min": 0.15,
        "max": 1.4,
        "value": 0.6,
        "step": 0.05
      }
    ],
    "polygons": [
      {
        "points": [
          [
            0,
            0
          ],
          [
            3,
            0
          ],
          [
            3,
            2
          ],
          [
            0,
            2
          ]
        ],
        "label": "xy",
        "labelAt": [
          1.5,
          1
        ],
        "color": "#6b7473",
        "fillOpacity": 0.08,
        "strokeOpacity": 0.6,
        "width": 1.6
      },
      {
        "points": [
          [
            3,
            0
          ],
          [
            "3+dx",
            0
          ],
          [
            "3+dx",
            2
          ],
          [
            3,
            2
          ]
        ],
        "label": "yΔx",
        "labelAt": [
          "3+dx/2",
          1
        ],
        "color": "#285586",
        "fillOpacity": 0.22,
        "strokeOpacity": 0.8,
        "width": 1.5
      },
      {
        "points": [
          [
            0,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            "2+dy"
          ],
          [
            0,
            "2+dy"
          ]
        ],
        "label": "xΔy",
        "labelAt": [
          1.5,
          "2+dy/2"
        ],
        "color": "#1e5c58",
        "fillOpacity": 0.22,
        "strokeOpacity": 0.8,
        "width": 1.5
      },
      {
        "points": [
          [
            3,
            2
          ],
          [
            "3+dx",
            2
          ],
          [
            "3+dx",
            "2+dy"
          ],
          [
            3,
            "2+dy"
          ]
        ],
        "label": "ΔxΔy",
        "labelAt": [
          "3+dx/2",
          "2+dy/2"
        ],
        "color": "#9a3f2d",
        "fillOpacity": 0.35,
        "strokeOpacity": 0.9,
        "width": 1.5
      }
    ],
    "texts": [
      {
        "at": [
          2.4,
          -0.62
        ],
        "text": "ΔS = yΔx + xΔy + ΔxΔy",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          2.4,
          -1.0
        ],
        "text": "dS = y dx + x dy（只保留两条长条）",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          2.4,
          -1.38
        ],
        "text": "角上的 ΔxΔy 是高阶小量 o(ρ)",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-多元函数可微、连续与可偏导的关系",
    "xRange": [
      -2.15,
      2.15
    ],
    "yRange": [
      -0.45,
      2.9
    ],
    "caption": "f(x,y)=√|xy| 在原点：沿坐标轴 z≡0，两条坐标截线的切线都水平，f_x(0,0)=f_y(0,0)=0 且函数连续；但沿 y=x 时 z=|x|，原点处是尖脊、切线方向随路径改变，没有统一切平面，因而不可微。拖动 k 与 P 比较不同路径。",
    "params": [
      {
        "key": "k",
        "label": "路径斜率 k",
        "min": 0,
        "max": 1.5,
        "value": 1,
        "step": 0.05
      },
      {
        "key": "x0",
        "label": "P 的横坐标",
        "min": 0.1,
        "max": 2.0,
        "value": 1.2,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "sqrt(abs(k))*abs(x)",
        "label": "沿 y=kx 的截面：z=√|k|·|x|",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P",
        "draggable": true,
        "color": "#9a3f2d"
      },
      {
        "x": 0,
        "y": 0,
        "label": "原点：尖脊",
        "draggable": false,
        "hollow": true,
        "color": "#9a3f2d"
      }
    ],
    "hlines": [
      {
        "y": 0,
        "label": "z=0（沿坐标轴）",
        "color": "#6b7473"
      }
    ],
    "texts": [
      {
        "at": [
          0,
          2.75
        ],
        "text": "沿 y=x（k=1）：z=|x|，原点形成尖脊",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          -0.3
        ],
        "text": "连续、偏导存在，却无统一切平面 ⇒ 不可微",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-复合函数求导（多元与一元复合）",
    "xRange": [
      0,
      0.9
    ],
    "yRange": [
      -1.5,
      23.5
    ],
    "caption": "z=f(u,v)=u²v+3uv⁴，u=eᵗ，v=sin t：全导数 dz/dt=f_u·u′(t)+f_v·v′(t)。蓝线是 u 通道的贡献，黄线是 v 通道的贡献，图中两段竖条在 t₀ 处叠加正好等于绿线 dz/dt。拖动 P 或滑块 t₀，观察两项如何此消彼长。",
    "params": [
      {
        "key": "t0",
        "label": "参数 t₀",
        "min": 0.05,
        "max": 0.85,
        "value": 0.6,
        "step": 0.01
      }
    ],
    "curves": [
      {
        "expr": "exp(2*x)*2*sin(x)+3*exp(x)*sin(x)**4",
        "label": "u 通道：f_u·u′(t)",
        "color": "#285586",
        "width": 2.0
      },
      {
        "expr": "(exp(2*x)+12*exp(x)*sin(x)**3)*cos(x)",
        "label": "v 通道：f_v·v′(t)",
        "color": "#b07d2b",
        "width": 2.0
      },
      {
        "expr": "exp(2*x)*(2*sin(x)+cos(x))+3*exp(x)*sin(x)**3*(sin(x)+4*cos(x))",
        "label": "dz/dt = 两通道相加",
        "color": "#1e5c58",
        "width": 2.8
      }
    ],
    "points": [
      {
        "curve": 2,
        "xParam": "t0",
        "label": "P：dz/dt",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          "t0",
          0
        ],
        "to": [
          "t0",
          "exp(2*t0)*2*sin(t0)+3*exp(t0)*sin(t0)**4"
        ],
        "label": "u 通道",
        "labelAt": [
          "t0+0.04",
          "exp(2*t0)*sin(t0)+1.5*exp(t0)*sin(t0)**4"
        ],
        "color": "#285586",
        "width": 3.2
      },
      {
        "from": [
          "t0",
          "exp(2*t0)*2*sin(t0)+3*exp(t0)*sin(t0)**4"
        ],
        "to": [
          "t0",
          "exp(2*t0)*(2*sin(t0)+cos(t0))+3*exp(t0)*sin(t0)**3*(sin(t0)+4*cos(t0))"
        ],
        "label": "v 通道",
        "labelAt": [
          "t0+0.04",
          "exp(2*t0)*0.5*(2*sin(t0)+cos(t0))+1.5*exp(t0)*sin(t0)**3*(sin(t0)+4*cos(t0))"
        ],
        "color": "#b07d2b",
        "width": 3.2
      }
    ],
    "hlines": [
      {
        "y": 0,
        "label": "0",
        "color": "#6b7473"
      }
    ],
    "texts": [
      {
        "at": [
          0.45,
          22.6
        ],
        "text": "z=u²v+3uv⁴，u=eᵗ，v=sin t",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.45,
          20.6
        ],
        "text": "dz/dt = f_u·u′ + f_v·v′（两条路径相加）",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-复合函数求导（多元与多元复合）",
    "xRange": [
      -1.45,
      1.45
    ],
    "yRange": [
      -9,
      9
    ],
    "caption": "以 z=u²+uv+v²、u=x+y、v=x−y 为例，固定 y=y₀ 沿 x 方向走：u 通道贡献 f_u·u_x=3x+y₀，v 通道贡献 f_v·v_x=3x−y₀，两条路径相加得 z_x=6x（与直接代入 z=3x²+y² 求导一致）。拖动 x₀、y₀，观察 y₀ 在相加时抵消。",
    "params": [
      {
        "key": "y0",
        "label": "固定的 y₀",
        "min": -2,
        "max": 2,
        "value": 0.8,
        "step": 0.1
      },
      {
        "key": "x0",
        "label": "x₀",
        "min": 0.2,
        "max": 1.1,
        "value": 0.9,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "3*x+y0",
        "label": "u 通道：f_u·u_x = 3x+y₀",
        "color": "#285586",
        "width": 2.2
      },
      {
        "expr": "3*x-y0",
        "label": "v 通道：f_v·v_x = 3x−y₀",
        "color": "#b07d2b",
        "width": 2.2
      },
      {
        "expr": "6*x",
        "label": "两通道相加：z_x = 6x",
        "color": "#1e5c58",
        "width": 2.8
      }
    ],
    "points": [
      {
        "curve": 2,
        "xParam": "x0",
        "label": "P：z_x=6x₀",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          "x0",
          0
        ],
        "to": [
          "x0",
          "3*x0+y0"
        ],
        "label": "u 通道",
        "labelAt": [
          "x0+0.05",
          "(3*x0+y0)/2"
        ],
        "color": "#285586",
        "width": 3.2
      },
      {
        "from": [
          "x0",
          "3*x0+y0"
        ],
        "to": [
          "x0",
          "6*x0"
        ],
        "label": "v 通道",
        "labelAt": [
          "x0+0.05",
          "(9*x0+y0)/2"
        ],
        "color": "#b07d2b",
        "width": 3.2
      }
    ],
    "hlines": [
      {
        "y": 0,
        "label": "0",
        "color": "#6b7473"
      }
    ],
    "texts": [
      {
        "at": [
          0,
          8.3
        ],
        "text": "z=u²+uv+v²，u=x+y，v=x−y，固定 y=y₀",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          -8.2
        ],
        "text": "f_u·u_x + f_v·v_x = (3x+y₀) + (3x−y₀) = 6x = z_x",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-全微分形式不变性",
    "xRange": [
      -1.6,
      1.4
    ],
    "yRange": [
      -2.5,
      8
    ],
    "caption": "沿 y=0.5 截曲面 z=sin(xy)+e^(x+y) 得曲线 z(x)；全微分 dz 正是切平面在该截面上的高度增量。拖动 x₀ 与 h，比较 dz 与 Δz，体会同一线性近似在 (x,y) 与 (u,v) 两套坐标下形式相同。",
    "params": [
      {
        "key": "x0",
        "label": "切点 x₀",
        "min": -1,
        "max": 0.8,
        "step": 0.05,
        "value": 0.2
      },
      {
        "key": "h",
        "label": "增量 h",
        "min": 0.1,
        "max": 0.6,
        "step": 0.05,
        "value": 0.4
      }
    ],
    "curves": [
      {
        "expr": "sin(0.5*x)+exp(x+0.5)",
        "label": "z = sin(xy)+e^(x+y)（y=0.5 截面）",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "sin(0.5*x0)+exp(x0+0.5)+(0.5*cos(0.5*x0)+exp(x0+0.5))*(x-x0)",
        "label": "切平面上的高度增量 dz",
        "color": "#9a3f2d",
        "dash": true,
        "width": 2
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P",
        "draggable": true,
        "color": "#1e5c58"
      }
    ],
    "segments": [
      {
        "from": [
          "x0",
          "sin(0.5*x0)+exp(x0+0.5)"
        ],
        "to": [
          "x0+h",
          "sin(0.5*x0)+exp(x0+0.5)"
        ],
        "label": "dx = Δx",
        "color": "#6b7473",
        "dash": true,
        "width": 1.4
      },
      {
        "from": [
          "x0+h",
          "sin(0.5*x0)+exp(x0+0.5)"
        ],
        "to": [
          "x0+h",
          "sin(0.5*x0)+exp(x0+0.5)+(0.5*cos(0.5*x0)+exp(x0+0.5))*h"
        ],
        "label": "dz",
        "color": "#9a3f2d",
        "width": 2
      },
      {
        "from": [
          "x0+h",
          "sin(0.5*x0)+exp(x0+0.5)+(0.5*cos(0.5*x0)+exp(x0+0.5))*h"
        ],
        "to": [
          "x0+h",
          "sin(0.5*(x0+h))+exp(x0+h+0.5)"
        ],
        "label": "Δz−dz",
        "color": "#285586",
        "width": 1.8
      }
    ],
    "texts": [
      {
        "at": [
          0,
          7.3
        ],
        "text": "dz = z_u du + z_v dv = z_x dx + z_y dy",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -1.5,
          -1.6
        ],
        "text": "同一张曲面，两套坐标量出的 dz 相同",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-带抽象函数的复合函数偏导",
    "xRange": [
      -1.6,
      1.6
    ],
    "yRange": [
      -0.3,
      3.4
    ],
    "caption": "把 f 想成 uOv 平面上的曲面 z=f(u,v)，其两个坡度是 f₁′、f₂′；沿 x 走 Δx 时 u=x²−y²、v=e^(xy) 分别变化，两个通道的贡献相加得 z_x。图中取 f=u²/2+sin v、y=0.5，拖动 x₀ 看切线与复合曲线。",
    "params": [
      {
        "key": "x0",
        "label": "切点 x₀",
        "min": -0.8,
        "max": 1.2,
        "step": 0.05,
        "value": 1.0
      }
    ],
    "curves": [
      {
        "expr": "0.5*(x**2-0.25)**2+sin(exp(0.5*x))",
        "label": "z=f(x²−y², e^(xy))，y=0.5（f=u²/2+sin v）",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "0.5*(x0**2-0.25)**2+sin(exp(0.5*x0))+(2*x0*(x0**2-0.25)+0.5*exp(0.5*x0)*cos(exp(0.5*x0)))*(x-x0)",
        "label": "x₀ 处切线（斜率 z_x）",
        "color": "#9a3f2d",
        "dash": true,
        "width": 2
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P",
        "draggable": true,
        "color": "#1e5c58"
      }
    ],
    "texts": [
      {
        "at": [
          0,
          3.1
        ],
        "text": "∂z/∂x = f₁′·2x + f₂′·y e^(xy)",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-一个方程确定的隐函数求导",
    "xRange": [
      -6.2,
      4.6
    ],
    "yRange": [
      -2.2,
      3.5
    ],
    "caption": "F(x,y)=e^y+xy−e=0 的等值曲线：∇F=(Fₓ,F_y) 垂直于曲线，切线斜率 = −Fₓ/F_y。拖动 P（其纵坐标为 t₀）沿曲线移动；当 F_y=0 时切线竖直，曲线在 P 附近不能写成 y=y(x)。",
    "params": [
      {
        "key": "t0",
        "label": "P 的纵坐标 t₀",
        "min": 0.4,
        "max": 2.0,
        "step": 0.05,
        "value": 1.0
      }
    ],
    "paramCurves": [
      {
        "xExpr": "(e-exp(t))/t",
        "yExpr": "t",
        "tRange": [
          0.35,
          2.6
        ],
        "label": "F(x,y)=0（y>0 分支）",
        "color": "#1e5c58",
        "samples": 300
      },
      {
        "xExpr": "(e-exp(t))/t",
        "yExpr": "t",
        "tRange": [
          -1.5,
          -0.35
        ],
        "label": "F(x,y)=0（y<0 分支）",
        "color": "#1e5c58",
        "samples": 300
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P",
        "draggable": true,
        "color": "#1e5c58"
      }
    ],
    "segments": [
      {
        "from": [
          "(e-exp(t0))/t0-1.2",
          "t0+1.2*t0**2/(t0*exp(t0)+e-exp(t0))"
        ],
        "to": [
          "(e-exp(t0))/t0+1.2",
          "t0-1.2*t0**2/(t0*exp(t0)+e-exp(t0))"
        ],
        "label": "切线：斜率 −Fₓ/F_y",
        "color": "#9a3f2d",
        "width": 2
      },
      {
        "from": [
          "(e-exp(t0))/t0",
          "t0"
        ],
        "to": [
          "(e-exp(t0))/t0+0.25*t0",
          "t0+0.25*(exp(t0)+(e-exp(t0))/t0)"
        ],
        "label": "∇F=(Fₓ,F_y)",
        "arrow": true,
        "color": "#285586",
        "width": 1.8
      }
    ],
    "texts": [
      {
        "at": [
          -5.9,
          2.9
        ],
        "text": "梯度垂直于等值线，切线与之垂直",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -5.9,
          2.5
        ],
        "text": "F_y=0 时切线竖直，不能写成 y=y(x)",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-方程组确定的隐函数求导",
    "xRange": [
      0,
      1.1
    ],
    "yRange": [
      0,
      1.2
    ],
    "caption": "固定 x=a，在 yOz 平面里 F=0、G=0 各是一条曲线，交点就是 (y(x),z(x))。拖动 a 两曲线同时移动、交点连续移动；J=∂(F,G)/∂(y,z)≠0 表示两曲线横截相交、隐函数存在。",
    "params": [
      {
        "key": "a",
        "label": "固定的 x = a",
        "min": 0,
        "max": 0.3,
        "step": 0.01,
        "value": 0.1
      }
    ],
    "curves": [
      {
        "expr": "a**2+2*x**2",
        "label": "F=0：z=x²+2y²",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "sqrt(x-2*a**2)",
        "label": "G=0：z=√(y−2x²)（上半支）",
        "color": "#285586",
        "width": 2.4
      }
    ],
    "texts": [
      {
        "at": [
          0.02,
          1.1
        ],
        "text": "yOz 平面（横轴 y，纵轴 z），固定 x=a",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.42,
          0.95
        ],
        "text": "交点 (y(x), z(x)) 随 a 移动",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-空间曲线的切线与法平面",
    "xRange": [
      -0.8,
      1.8
    ],
    "yRange": [
      -1,
      4.3
    ],
    "caption": "空间曲线 x=t, y=t², z=t³ 在 xy 面投影为 y=x²、在 xz 面投影为 z=x³。P、Q 处切线斜率分别为 2t 与 3t²，正是切向量 T=(1,2t,3t²) 的 y、z 分量；法平面过 M 且以 T 为法向量。",
    "params": [
      {
        "key": "t0",
        "label": "参数 t",
        "min": -0.5,
        "max": 1.6,
        "step": 0.05,
        "value": 1.2
      }
    ],
    "curves": [
      {
        "expr": "x**2",
        "label": "xy 面投影：y=x²",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "x**3",
        "label": "xz 面投影：z=x³",
        "color": "#285586",
        "width": 2.6
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "t0",
        "label": "P(t, t²)",
        "draggable": true,
        "tangent": true,
        "color": "#1e5c58"
      },
      {
        "curve": 1,
        "xParam": "t0",
        "label": "Q(t, t³)",
        "draggable": true,
        "tangent": true,
        "color": "#285586"
      }
    ],
    "texts": [
      {
        "at": [
          -0.7,
          3.9
        ],
        "text": "T=(1,2t,3t²)，法平面垂直于 T",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -0.7,
          3.5
        ],
        "text": "两投影切线斜率：2t 与 3t²",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-曲面的切平面与法线",
    "xRange": [
      -4.8,
      4.8
    ],
    "yRange": [
      -4.8,
      4.8
    ],
    "caption": "z=x²+y²−1 的等高线是同心圆：P 处梯度 (2x,2y) 垂直于等高线，其分量 fₓ=2x、f_y=2y 正是切平面沿 x、y 方向的坡度，切平面法向量为 (fₓ,f_y,−1)。拖动 P 点（θ）观察。",
    "params": [
      {
        "key": "t0",
        "label": "点 P 的方向角 θ",
        "min": 0,
        "max": 6.2832,
        "step": 0.02,
        "value": 0.4636
      }
    ],
    "paramCurves": [
      {
        "xExpr": "sqrt(2)*cos(t)",
        "yExpr": "sqrt(2)*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "等高线 z=1",
        "color": "#6b7473",
        "dash": true,
        "samples": 200
      },
      {
        "xExpr": "sqrt(5)*cos(t)",
        "yExpr": "sqrt(5)*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "等高线 z=4（过 (2,1)）",
        "color": "#1e5c58",
        "samples": 300
      },
      {
        "xExpr": "3*cos(t)",
        "yExpr": "3*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "等高线 z=8",
        "color": "#6b7473",
        "dash": true,
        "samples": 200
      }
    ],
    "points": [
      {
        "paramCurve": 1,
        "tParam": "t0",
        "label": "P",
        "draggable": true,
        "color": "#1e5c58"
      }
    ],
    "segments": [
      {
        "from": [
          "sqrt(5)*cos(t0)",
          "sqrt(5)*sin(t0)"
        ],
        "to": [
          "2*sqrt(5)*cos(t0)",
          "2*sqrt(5)*sin(t0)"
        ],
        "label": "∇z=(2x,2y)",
        "labelAt": [
          "1.6*sqrt(5)*cos(t0)+0.1",
          "1.6*sqrt(5)*sin(t0)+0.25"
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2
      },
      {
        "from": [
          "sqrt(5)*cos(t0)+1.6*sin(t0)",
          "sqrt(5)*sin(t0)-1.6*cos(t0)"
        ],
        "to": [
          "sqrt(5)*cos(t0)-1.6*sin(t0)",
          "sqrt(5)*sin(t0)+1.6*cos(t0)"
        ],
        "label": "等高线切线",
        "labelAt": [
          "sqrt(5)*cos(t0)+1.6*sin(t0)+0.1",
          "sqrt(5)*sin(t0)-1.6*cos(t0)-0.3"
        ],
        "color": "#285586",
        "width": 1.6
      }
    ],
    "texts": [
      {
        "at": [
          -4.6,
          4.5
        ],
        "text": "切平面法向量 n=(fₓ,f_y,−1)，梯度垂直于等高线",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-方向导数",
    "xRange": [
      -1.05,
      1.05
    ],
    "yRange": [
      -1.6,
      9.8
    ],
    "caption": "z=xe^(2y) 在 P₀(1,0) 沿方向角 θ 的射线：截线 g(t)=(1+t cosθ)e^(2t sinθ)。拖动 θ，t=0 处切线斜率就是方向导数 f_l=∇f·e=cosθ+2sinθ；默认 θ=−π/4 时约为 −0.707。",
    "params": [
      {
        "key": "th",
        "label": "方向角 θ",
        "min": -1,
        "max": 1,
        "step": 0.05,
        "value": -0.7854
      }
    ],
    "curves": [
      {
        "expr": "(1+x*cos(th))*exp(2*x*sin(th))",
        "label": "截线 g(t)=f(P₀+t e)，P₀=(1,0)",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "1+(cos(th)+2*sin(th))*x",
        "label": "t=0 处切线，斜率=方向导数",
        "color": "#9a3f2d",
        "dash": true,
        "width": 2
      }
    ],
    "points": [
      {
        "x": 0,
        "y": 1,
        "label": "P₀（t=0）",
        "draggable": false,
        "color": "#1e5c58"
      },
      {
        "curve": 0,
        "x": 0.5,
        "label": "Q",
        "draggable": true
      }
    ],
    "texts": [
      {
        "at": [
          0,
          8.8
        ],
        "text": "方向导数 = t=0 的切线斜率",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-梯度",
    "xRange": [
      -5,
      5
    ],
    "yRange": [
      -5,
      5
    ],
    "caption": "f(x,y)=x²+y² 的等高线是同心圆，越向外 c 越大；P 处梯度 (2x,2y) 沿半径向外、垂直于等高线，模为 2r。拖动 θ 或 r，观察梯度随半径增大而变长，沿等高线方向导数为 0。",
    "params": [
      {
        "key": "r",
        "label": "半径 r",
        "min": 0.6,
        "max": 2.4,
        "step": 0.05,
        "value": 1.5
      },
      {
        "key": "th",
        "label": "极角 θ",
        "min": 0,
        "max": 6.2832,
        "step": 0.02,
        "value": 0.9
      }
    ],
    "paramCurves": [
      {
        "xExpr": "r*cos(t)",
        "yExpr": "r*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "等高线 f=r²（当前）",
        "color": "#1e5c58",
        "samples": 300
      },
      {
        "xExpr": "cos(t)",
        "yExpr": "sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "f=1",
        "color": "#6b7473",
        "dash": true,
        "samples": 200
      },
      {
        "xExpr": "2*cos(t)",
        "yExpr": "2*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "f=4",
        "color": "#6b7473",
        "dash": true,
        "samples": 200
      },
      {
        "xExpr": "3*cos(t)",
        "yExpr": "3*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "f=9",
        "color": "#6b7473",
        "dash": true,
        "samples": 200
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "th",
        "label": "P",
        "draggable": true,
        "color": "#1e5c58"
      }
    ],
    "segments": [
      {
        "from": [
          "r*cos(th)",
          "r*sin(th)"
        ],
        "to": [
          "2*r*cos(th)",
          "2*r*sin(th)"
        ],
        "label": "∇f=(2x,2y)",
        "labelAt": [
          "1.65*r*cos(th)+0.15",
          "1.65*r*sin(th)+0.15"
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2
      },
      {
        "from": [
          "r*cos(th)",
          "r*sin(th)"
        ],
        "to": [
          "r*cos(th)-1.2*sin(th)",
          "r*sin(th)+1.2*cos(th)"
        ],
        "label": "沿等高线：方向导数为 0",
        "labelAt": [
          "r*cos(th)-0.5*sin(th)+0.15",
          "r*sin(th)+0.5*cos(th)+0.15"
        ],
        "color": "#285586",
        "dash": true,
        "width": 1.6
      }
    ],
    "texts": [
      {
        "at": [
          -4.7,
          4.4
        ],
        "text": "越向外 c 越大，等高线越密，|∇f|=2r 越大",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-多元函数的极值与最值",
    "xRange": [
      -3.2,
      3.2
    ],
    "yRange": [
      -3.2,
      3.2
    ],
    "caption": "z=x²−y² 的等高线 x²−y²=c 是双曲线，在原点交叉成十字：沿 x 轴 f>0、沿 y 轴 f<0，所以 O 是鞍点（AC−B²<0），不是极值点。拖动 P 沿等高线走 f 不变；闭区域最值还要比较边界。",
    "params": [
      {
        "key": "t0",
        "label": "P 的双曲参数",
        "min": -1.1,
        "max": 1.1,
        "step": 0.05,
        "value": 0.7
      }
    ],
    "curves": [
      {
        "expr": "x",
        "label": "等高线 c=0：y=x",
        "color": "#6b7473",
        "dash": true
      },
      {
        "expr": "-x",
        "label": "等高线 c=0：y=−x",
        "color": "#6b7473",
        "dash": true
      }
    ],
    "paramCurves": [
      {
        "xExpr": "cosh(t)",
        "yExpr": "sinh(t)",
        "tRange": [
          -1.2,
          1.2
        ],
        "label": "c=1：x²−y²=1（右支）",
        "color": "#9a3f2d",
        "samples": 200
      },
      {
        "xExpr": "-cosh(t)",
        "yExpr": "sinh(t)",
        "tRange": [
          -1.2,
          1.2
        ],
        "label": "c=1（左支）",
        "color": "#9a3f2d",
        "samples": 200
      },
      {
        "xExpr": "sinh(t)",
        "yExpr": "cosh(t)",
        "tRange": [
          -1.2,
          1.2
        ],
        "label": "c=−1：y²−x²=1（上支）",
        "color": "#285586",
        "samples": 200
      },
      {
        "xExpr": "sinh(t)",
        "yExpr": "-cosh(t)",
        "tRange": [
          -1.2,
          1.2
        ],
        "label": "c=−1（下支）",
        "color": "#285586",
        "samples": 200
      },
      {
        "xExpr": "2.2*cos(t)",
        "yExpr": "2.2*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "闭区域 D 的边界",
        "color": "#b07d2b",
        "dash": true,
        "samples": 300
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P（f=1）",
        "draggable": true,
        "color": "#9a3f2d"
      },
      {
        "x": 0,
        "y": 0,
        "label": "鞍点 O",
        "draggable": false,
        "hollow": true,
        "color": "#1e5c58"
      }
    ],
    "texts": [
      {
        "at": [
          -3.0,
          2.9
        ],
        "text": "沿 x 轴 f>0，沿 y 轴 f<0；O 是鞍点",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-条件极值与拉格朗日乘数法",
    "xRange": [
      0.3,
      6.8
    ],
    "yRange": [
      0,
      7.4
    ],
    "caption": "约束 x+y=6 与目标等值线 V=πxy²=c：在切点 (2,4) 处两曲线相切，∇f∥∇φ，V 取最大值 32π；拖动 P 沿约束线走，经过 P 的等值线一般与约束线相交而非相切。",
    "params": [
      {
        "key": "a",
        "label": "P 的横坐标 a",
        "min": 0.5,
        "max": 5.5,
        "step": 0.05,
        "value": 3.0
      }
    ],
    "curves": [
      {
        "expr": "6-x",
        "label": "约束 φ(x,y)=x+y−6=0",
        "color": "#285586",
        "width": 2.4
      },
      {
        "expr": "sqrt(32/x)",
        "label": "目标等值线 V=32π（与约束线相切）",
        "color": "#9a3f2d",
        "dash": true,
        "width": 2
      },
      {
        "expr": "sqrt(a*(6-a)**2/x)",
        "label": "过 P 的等值线 V=π a(6−a)²",
        "color": "#b07d2b",
        "width": 2
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "a",
        "label": "P",
        "draggable": true,
        "color": "#b07d2b"
      },
      {
        "x": 2,
        "y": 4,
        "label": "切点 (2,4)",
        "draggable": false,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          2,
          4
        ],
        "to": [
          2.9,
          4.9
        ],
        "label": "∇f",
        "labelAt": [
          3.0,
          4.6
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2
      },
      {
        "from": [
          2,
          4
        ],
        "to": [
          2.4,
          4.4
        ],
        "label": "∇φ",
        "labelAt": [
          2.5,
          4.15
        ],
        "arrow": true,
        "color": "#285586",
        "width": 2
      }
    ],
    "texts": [
      {
        "at": [
          0.45,
          7.1
        ],
        "text": "周长 12：x+y=6，V=πxy²",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.45,
          6.65
        ],
        "text": "切点处 ∇f 与 ∇φ 平行",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-二重积分概念",
    "xRange": [
      -0.15,
      2.35
    ],
    "yRange": [
      -0.35,
      3.0
    ],
    "caption": "把曲顶柱体沿 y=1 切开看截面：粗网格的细柱高取 f(ξ,η)、底宽 Δx=0.4，柱体体积和 ΣfΔσ 随网格加密逼近曲顶柱体体积；f≡1 时积分值就是底面积 A。",
    "params": [
      {
        "key": "x0",
        "label": "取样点 x₀",
        "min": 0.05,
        "max": 1.95,
        "step": 0.05,
        "value": 0.8
      }
    ],
    "curves": [
      {
        "expr": "1.5+x**2/4",
        "label": "z = f(x,1)（沿 y=1 的截面）",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "areas": [
      {
        "upper": "1.5+x**2/4",
        "lower": "0",
        "from": 0,
        "to": 2,
        "label": "∬_D f dσ",
        "color": "#9a3f2d"
      }
    ],
    "polygons": [
      {
        "points": [
          [
            0,
            0
          ],
          [
            0.4,
            0
          ],
          [
            0.4,
            1.5
          ],
          [
            0,
            1.5
          ]
        ],
        "color": "#b07d2b",
        "fillOpacity": 0.18,
        "strokeOpacity": 0.55,
        "width": 1.2
      },
      {
        "points": [
          [
            0.4,
            0
          ],
          [
            0.8,
            0
          ],
          [
            0.8,
            1.54
          ],
          [
            0.4,
            1.54
          ]
        ],
        "color": "#b07d2b",
        "fillOpacity": 0.18,
        "strokeOpacity": 0.55,
        "width": 1.2
      },
      {
        "points": [
          [
            0.8,
            0
          ],
          [
            1.2,
            0
          ],
          [
            1.2,
            1.66
          ],
          [
            0.8,
            1.66
          ]
        ],
        "label": "ΔV≈fΔσ",
        "labelAt": [
          1.0,
          0.8
        ],
        "color": "#b07d2b",
        "fillOpacity": 0.18,
        "strokeOpacity": 0.55,
        "width": 1.2
      },
      {
        "points": [
          [
            1.2,
            0
          ],
          [
            1.6,
            0
          ],
          [
            1.6,
            1.86
          ],
          [
            1.2,
            1.86
          ]
        ],
        "color": "#b07d2b",
        "fillOpacity": 0.18,
        "strokeOpacity": 0.55,
        "width": 1.2
      },
      {
        "points": [
          [
            1.6,
            0
          ],
          [
            2,
            0
          ],
          [
            2,
            2.14
          ],
          [
            1.6,
            2.14
          ]
        ],
        "color": "#b07d2b",
        "fillOpacity": 0.18,
        "strokeOpacity": 0.55,
        "width": 1.2
      }
    ],
    "segments": [
      {
        "from": [
          "x0",
          "0"
        ],
        "to": [
          "x0",
          "1.5+x0**2/4"
        ],
        "label": "高≈f(ξ,η)",
        "labelAt": [
          "x0-0.02",
          "1.0"
        ],
        "color": "#6b7473",
        "dash": true,
        "width": 1.5
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P（取高 f(ξ,η)）",
        "draggable": true,
        "color": "#1e5c58"
      }
    ],
    "texts": [
      {
        "at": [
          1.1,
          2.82
        ],
        "text": "∬_D f dσ = lim Σ f(ξᵢ,ηᵢ)Δσᵢ",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          1.1,
          2.55
        ],
        "text": "f≡1 时 ∬_D dσ = A（底面积）",
        "anchor": "middle",
        "size": 11.5,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-二重积分性质",
    "xRange": [
      -0.3,
      4.1
    ],
    "yRange": [
      -0.8,
      2.9
    ],
    "caption": "圆盘 D 与直线 x+y=1 相切于 (1,0)，整个圆盘在直线上方，所以 D 上恒有 x+y≥1，从而 (x+y)²≤(x+y)³；拖动 P 沿圆周移动，它的坐标和始终满足 x+y≥1。",
    "params": [
      {
        "key": "t0",
        "label": "P 的圆周角 t",
        "min": 0,
        "max": 6.2832,
        "step": 0.02,
        "value": 0.9
      }
    ],
    "curves": [
      {
        "expr": "1-x",
        "label": "直线 x+y=1",
        "color": "#9a3f2d",
        "dash": true,
        "width": 2
      }
    ],
    "paramCurves": [
      {
        "xExpr": "2+sqrt(2)*cos(t)",
        "yExpr": "1+sqrt(2)*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "圆盘边界 (x−2)²+(y−1)²=2",
        "color": "#285586",
        "samples": 240
      }
    ],
    "areas": [
      {
        "upper": "1+sqrt(max(0,2-(x-2)**2))",
        "lower": "1-sqrt(max(0,2-(x-2)**2))",
        "from": 0.5858,
        "to": 3.4142,
        "label": "圆盘 D 的面积",
        "color": "#285586"
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P",
        "draggable": true,
        "color": "#285586"
      },
      {
        "x": 1,
        "y": 0,
        "label": "切点(1,0)",
        "draggable": false,
        "color": "#9a3f2d"
      },
      {
        "x": 2,
        "y": 1,
        "label": "圆心(2,1)",
        "draggable": false,
        "color": "#6b7473"
      }
    ],
    "segments": [
      {
        "from": [
          "2",
          "1"
        ],
        "to": [
          "2+sqrt(2)*cos(t0)",
          "1+sqrt(2)*sin(t0)"
        ],
        "label": "r=√2",
        "labelAt": [
          "2.15",
          "1.25"
        ],
        "color": "#6b7473",
        "dash": true,
        "width": 1.4
      }
    ],
    "texts": [
      {
        "at": [
          1.95,
          2.62
        ],
        "text": "D 上 x+y≥1 ⇒ (x+y)²≤(x+y)³（比较被积函数）",
        "anchor": "middle",
        "size": 11.5,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-二重积分直角坐标计算",
    "xRange": [
      -0.25,
      2.45
    ],
    "yRange": [
      -0.45,
      4.75
    ],
    "caption": "X 型区域 D：x²≤y≤2x，0≤x≤2。竖条固定 x₀，从下边界扫到上边界；横条固定 y₀，从左边界 x=y/2 扫到右边界 x=√y。拖动两块滑块比较两种扫描方向的积分限。",
    "params": [
      {
        "key": "x0",
        "label": "竖条位置 x₀",
        "min": 0.05,
        "max": 1.85,
        "step": 0.05,
        "value": 0.9
      },
      {
        "key": "y0",
        "label": "横条位置 y₀",
        "min": 0.1,
        "max": 3.55,
        "step": 0.05,
        "value": 1.2
      }
    ],
    "curves": [
      {
        "expr": "x**2",
        "label": "下边界 y=x²",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "2*x",
        "label": "上边界 y=2x",
        "color": "#9a3f2d",
        "width": 2.6
      }
    ],
    "areas": [
      {
        "upper": "2*x",
        "lower": "x**2",
        "from": 0,
        "to": 2,
        "label": "D 的面积",
        "color": "#b07d2b"
      }
    ],
    "polygons": [
      {
        "points": [
          [
            "x0",
            "x0**2"
          ],
          [
            "x0+0.08",
            "(x0+0.08)**2"
          ],
          [
            "x0+0.08",
            "2*(x0+0.08)"
          ],
          [
            "x0",
            "2*x0"
          ]
        ],
        "label": "竖条 dx",
        "labelAt": [
          "x0+0.04",
          "2*x0+0.18"
        ],
        "color": "#b07d2b",
        "fillOpacity": 0.35,
        "strokeOpacity": 0.85,
        "width": 1.5
      },
      {
        "points": [
          [
            "y0/2",
            "y0"
          ],
          [
            "sqrt(y0)",
            "y0"
          ],
          [
            "sqrt(y0+0.12)",
            "y0+0.12"
          ],
          [
            "(y0+0.12)/2",
            "y0+0.12"
          ]
        ],
        "label": "横条 dy",
        "labelAt": [
          "0.5*(y0/2+sqrt(y0))",
          "y0+0.06"
        ],
        "color": "#285586",
        "fillOpacity": 0.35,
        "strokeOpacity": 0.85,
        "width": 1.5
      }
    ],
    "points": [
      {
        "curve": 1,
        "xParam": "x0",
        "label": "上边界点",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "texts": [
      {
        "at": [
          1.1,
          4.55
        ],
        "text": "X 型：∫_a^b dx∫_{φ₁(x)}^{φ₂(x)} f(x,y) dy（竖向细条）",
        "anchor": "middle",
        "size": 11.5,
        "color": "#3d4a4e"
      },
      {
        "at": [
          1.1,
          4.2
        ],
        "text": "Y 型：∫_c^d dy∫_{ψ₁(y)}^{ψ₂(y)} f(x,y) dx（横向细条）",
        "anchor": "middle",
        "size": 11.5,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-交换积分次序",
    "xRange": [
      -0.08,
      1.35
    ],
    "yRange": [
      -0.1,
      1.3
    ],
    "caption": "区域 D={0≤y≤1, √y≤x≤1} 就是 y≤x²、x≤1 的阴影部分。原积分先固定 y 横着扫（x 从 √y 到 1）；交换次序后先固定 x 竖着扫（y 从 0 到 x²），区域不变而内层变为可积。",
    "params": [
      {
        "key": "y0",
        "label": "横条高度 y₀",
        "min": 0.05,
        "max": 0.86,
        "step": 0.02,
        "value": 0.5
      },
      {
        "key": "x0",
        "label": "竖条位置 x₀",
        "min": 0.05,
        "max": 0.9,
        "step": 0.02,
        "value": 0.6
      }
    ],
    "curves": [
      {
        "expr": "x**2",
        "label": "y=x²（抛物线）",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "areas": [
      {
        "upper": "x**2",
        "lower": "0",
        "from": 0,
        "to": 1,
        "label": "D 的面积",
        "color": "#b07d2b"
      }
    ],
    "vlines": [
      {
        "x": 1,
        "label": "x=1",
        "color": "#6b7473"
      }
    ],
    "polygons": [
      {
        "points": [
          [
            "sqrt(y0)",
            "y0"
          ],
          [
            "1",
            "y0"
          ],
          [
            "1",
            "y0+0.07"
          ],
          [
            "sqrt(y0+0.07)",
            "y0+0.07"
          ]
        ],
        "label": "横条 dy",
        "labelAt": [
          "0.5*(sqrt(y0)+1)",
          "y0+0.035"
        ],
        "color": "#285586",
        "fillOpacity": 0.35,
        "strokeOpacity": 0.85,
        "width": 1.5
      },
      {
        "points": [
          [
            "x0",
            "0"
          ],
          [
            "x0+0.05",
            "0"
          ],
          [
            "x0+0.05",
            "(x0+0.05)**2"
          ],
          [
            "x0",
            "x0**2"
          ]
        ],
        "label": "竖条 dx",
        "labelAt": [
          "x0+0.025",
          "0.5*x0**2"
        ],
        "color": "#9a3f2d",
        "fillOpacity": 0.35,
        "strokeOpacity": 0.85,
        "width": 1.5
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "竖条上的边界点",
        "draggable": true,
        "color": "#1e5c58"
      }
    ],
    "texts": [
      {
        "at": [
          0.67,
          1.19
        ],
        "text": "原式：∫₀¹dy∫_{√y}^1 √(2+x³)dx（横着扫）",
        "anchor": "middle",
        "size": 11.5,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.67,
          1.08
        ],
        "text": "换序：∫₀¹dx∫₀^{x²} √(2+x³)dy（竖着扫）",
        "anchor": "middle",
        "size": 11.5,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-极坐标下二重积分计算",
    "xRange": [
      -2.55,
      2.7
    ],
    "yRange": [
      -2.55,
      2.55
    ],
    "caption": "极坐标网格：小格沿 ρ 方向宽 Δρ、沿 θ 方向对应弧长 ρΔθ，所以面积元 Δσ≈ρΔρΔθ；ρ 越大，同样角度间隔的小格越胖。拖动 ρ₀、θ₀ 移动高亮小格，观察它向外被拉长。",
    "params": [
      {
        "key": "r0",
        "label": "极径 ρ₀",
        "min": 0.2,
        "max": 1.65,
        "step": 0.05,
        "value": 1.1
      },
      {
        "key": "th0",
        "label": "极角 θ₀",
        "min": 0.05,
        "max": 5.5,
        "step": 0.02,
        "value": 0.6
      }
    ],
    "areas": [
      {
        "upper": "sqrt(max(0,4-x**2))",
        "lower": "-sqrt(max(0,4-x**2))",
        "from": -2,
        "to": 2,
        "label": "圆域 D：ρ≤2 的面积",
        "color": "#285586"
      }
    ],
    "paramCurves": [
      {
        "xExpr": "r0*cos(t)",
        "yExpr": "r0*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "ρ=r₀",
        "color": "#9a3f2d",
        "samples": 200
      }
    ],
    "circles": [
      {
        "center": [
          0,
          0
        ],
        "r": 2,
        "label": "ρ=2",
        "labelAt": [
          0,
          -2.3
        ],
        "color": "#285586",
        "width": 1.5
      },
      {
        "center": [
          0,
          0
        ],
        "r": 1,
        "label": "ρ=1",
        "labelAt": [
          0,
          -1.15
        ],
        "color": "#6b7473",
        "dash": true,
        "width": 1.2
      }
    ],
    "polygons": [
      {
        "points": [
          [
            "r0*cos(th0)",
            "r0*sin(th0)"
          ],
          [
            "(r0+0.35)*cos(th0)",
            "(r0+0.35)*sin(th0)"
          ],
          [
            "(r0+0.35)*cos(th0+0.35)",
            "(r0+0.35)*sin(th0+0.35)"
          ],
          [
            "r0*cos(th0+0.35)",
            "r0*sin(th0+0.35)"
          ]
        ],
        "label": "Δσ",
        "labelAt": [
          "(r0+0.175)*cos(th0+0.175)",
          "(r0+0.175)*sin(th0+0.175)"
        ],
        "color": "#9a3f2d",
        "fillOpacity": 0.4,
        "strokeOpacity": 0.9,
        "width": 1.6
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "2.75*cos(th0)",
          "2.75*sin(th0)"
        ],
        "label": "θ=θ₀",
        "labelAt": [
          "2.25*cos(th0)+0.1",
          "2.25*sin(th0)+0.1"
        ],
        "color": "#9a3f2d",
        "width": 1.4
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "2.75*cos(th0+0.35)",
          "2.75*sin(th0+0.35)"
        ],
        "label": "θ+Δθ",
        "labelAt": [
          "2.45*cos(th0+0.35)+0.1",
          "2.45*sin(th0+0.35)+0.1"
        ],
        "color": "#9a3f2d",
        "dash": true,
        "width": 1.4
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "r0*cos(th0)",
          "r0*sin(th0)"
        ],
        "label": "ρ₀",
        "color": "#b07d2b",
        "arrow": true,
        "width": 1.8
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "th0",
        "label": "P(ρ₀,θ₀)",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "texts": [
      {
        "at": [
          0,
          2.44
        ],
        "text": "极坐标面积元：dσ = ρ dρ dθ",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-三重积分概念",
    "xRange": [
      -0.25,
      1.85
    ],
    "yRange": [
      -0.25,
      1.72
    ],
    "caption": "单位立方体 Ω 被三组平行坐标面的平面切成小方块 ΔV，每块质量近似 f(ξ,η,ζ)ΔV；拖动 s 让高亮小方块沿对角线移动：f=xyz 在原点附近几乎为 0、(1,1,1) 附近最重，质量要按位置加权累加。",
    "params": [
      {
        "key": "s",
        "label": "小方块位置 s",
        "min": 0,
        "max": 0.75,
        "step": 0.05,
        "value": 0.25
      }
    ],
    "polygons": [
      {
        "points": [
          [
            "1.55*s",
            "1.35*s"
          ],
          [
            "1.55*s+0.25",
            "1.35*s"
          ],
          [
            "1.55*s+0.25",
            "1.35*s+0.25"
          ],
          [
            "1.55*s",
            "1.35*s+0.25"
          ]
        ],
        "label": "ΔV",
        "labelAt": [
          "1.55*s+0.125",
          "1.35*s+0.125"
        ],
        "color": "#9a3f2d",
        "fillOpacity": 0.4,
        "strokeOpacity": 0.95,
        "width": 1.8
      },
      {
        "points": [
          [
            "1.55*s+0.25",
            "1.35*s"
          ],
          [
            "1.55*s+0.3875",
            "1.35*s+0.0875"
          ],
          [
            "1.55*s+0.3875",
            "1.35*s+0.3375"
          ],
          [
            "1.55*s+0.25",
            "1.35*s+0.25"
          ]
        ],
        "color": "#b07d2b",
        "fillOpacity": 0.35,
        "strokeOpacity": 0.9,
        "width": 1.6
      },
      {
        "points": [
          [
            "1.55*s",
            "1.35*s+0.25"
          ],
          [
            "1.55*s+0.25",
            "1.35*s+0.25"
          ],
          [
            "1.55*s+0.3875",
            "1.35*s+0.3375"
          ],
          [
            "1.55*s+0.1375",
            "1.35*s+0.3375"
          ]
        ],
        "color": "#c08a3e",
        "fillOpacity": 0.35,
        "strokeOpacity": 0.9,
        "width": 1.6
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          1,
          0
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          1,
          0
        ],
        "to": [
          1,
          1
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          1,
          1
        ],
        "to": [
          0,
          1
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          0,
          1
        ],
        "to": [
          0,
          0
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          1,
          0
        ],
        "to": [
          1.55,
          0.35
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          1.55,
          0.35
        ],
        "to": [
          1.55,
          1.35
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          1.55,
          1.35
        ],
        "to": [
          1,
          1
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          0.55,
          0.35
        ],
        "to": [
          0.55,
          1.35
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          0.55,
          1.35
        ],
        "to": [
          0,
          1
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          0.55,
          0.35
        ],
        "to": [
          1.55,
          0.35
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          1.55,
          1.35
        ],
        "to": [
          0.55,
          1.35
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          0.55,
          0.35
        ],
        "color": "#8c908c",
        "dash": true,
        "width": 1.2
      },
      {
        "from": [
          0.55,
          0.35
        ],
        "to": [
          1.55,
          0.35
        ],
        "color": "#8c908c",
        "dash": true,
        "width": 1.2
      },
      {
        "from": [
          0.55,
          0.35
        ],
        "to": [
          0.55,
          1.35
        ],
        "color": "#8c908c",
        "dash": true,
        "width": 1.2
      },
      {
        "from": [
          0.25,
          0
        ],
        "to": [
          0.25,
          1
        ],
        "color": "#c9c2b5",
        "width": 0.9
      },
      {
        "from": [
          0.5,
          0
        ],
        "to": [
          0.5,
          1
        ],
        "color": "#c9c2b5",
        "width": 0.9
      },
      {
        "from": [
          0.75,
          0
        ],
        "to": [
          0.75,
          1
        ],
        "color": "#c9c2b5",
        "width": 0.9
      },
      {
        "from": [
          0,
          0.25
        ],
        "to": [
          1,
          0.25
        ],
        "color": "#c9c2b5",
        "width": 0.9
      },
      {
        "from": [
          0,
          0.5
        ],
        "to": [
          1,
          0.5
        ],
        "color": "#c9c2b5",
        "width": 0.9
      },
      {
        "from": [
          0,
          0.75
        ],
        "to": [
          1,
          0.75
        ],
        "color": "#c9c2b5",
        "width": 0.9
      },
      {
        "from": [
          0.275,
          1.175
        ],
        "to": [
          1.275,
          1.175
        ],
        "color": "#c9c2b5",
        "width": 0.9
      },
      {
        "from": [
          0.5,
          1
        ],
        "to": [
          1.05,
          1.35
        ],
        "color": "#c9c2b5",
        "width": 0.9
      },
      {
        "from": [
          1.275,
          0.175
        ],
        "to": [
          1.275,
          1.175
        ],
        "color": "#c9c2b5",
        "width": 0.9
      },
      {
        "from": [
          1,
          0.5
        ],
        "to": [
          1.55,
          0.85
        ],
        "color": "#c9c2b5",
        "width": 0.9
      }
    ],
    "texts": [
      {
        "at": [
          0.92,
          1.6
        ],
        "text": "Ω：0≤x,y,z≤1，ΔV=ΔxΔyΔz",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.92,
          -0.13
        ],
        "text": "M≈Σ f(ξ,η,ζ)ΔV → ∭_Ω f dV",
        "anchor": "middle",
        "size": 11.5,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-三重积分性质",
    "xRange": [
      -0.3,
      1.9
    ],
    "yRange": [
      -0.3,
      1.62
    ],
    "caption": "单位立方体上密度 f=x+y+z：原点 m=0、(1,1,1) 处 M=3，平均密度 1.5。拖动对角线上的 P，看密度从 0 增到 3；等密度面 x+y+z=1.5 经过中心并把立方体分成体积相等的两半。",
    "params": [
      {
        "key": "t0",
        "label": "P 在对角线上的位置 t",
        "min": 0,
        "max": 1,
        "step": 0.02,
        "value": 0.5
      }
    ],
    "paramCurves": [
      {
        "xExpr": "1.55*t",
        "yExpr": "1.35*t",
        "tRange": [
          0,
          1
        ],
        "label": "对角线（密度 3t）",
        "color": "#b07d2b",
        "samples": 100
      }
    ],
    "polygons": [
      {
        "points": [
          [
            1.275,
            0.175
          ],
          [
            1.05,
            0.35
          ],
          [
            0.55,
            0.85
          ],
          [
            0.275,
            1.175
          ],
          [
            0.5,
            1
          ],
          [
            1,
            0.5
          ]
        ],
        "label": "等密度面 x+y+z=1.5",
        "labelAt": [
          0.775,
          0.6
        ],
        "color": "#9a3f2d",
        "fillOpacity": 0.3,
        "strokeOpacity": 0.9,
        "width": 1.8
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          1,
          0
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          1,
          0
        ],
        "to": [
          1,
          1
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          1,
          1
        ],
        "to": [
          0,
          1
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          0,
          1
        ],
        "to": [
          0,
          0
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          1,
          0
        ],
        "to": [
          1.55,
          0.35
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          1.55,
          0.35
        ],
        "to": [
          1.55,
          1.35
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          1.55,
          1.35
        ],
        "to": [
          1,
          1
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          0.55,
          0.35
        ],
        "to": [
          0.55,
          1.35
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          0.55,
          1.35
        ],
        "to": [
          0,
          1
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          0.55,
          0.35
        ],
        "to": [
          1.55,
          0.35
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          1.55,
          1.35
        ],
        "to": [
          0.55,
          1.35
        ],
        "color": "#3d4a4e",
        "width": 1.8
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          0.55,
          0.35
        ],
        "color": "#8c908c",
        "dash": true,
        "width": 1.2
      },
      {
        "from": [
          0.55,
          0.35
        ],
        "to": [
          1.55,
          0.35
        ],
        "color": "#8c908c",
        "dash": true,
        "width": 1.2
      },
      {
        "from": [
          0.55,
          0.35
        ],
        "to": [
          0.55,
          1.35
        ],
        "color": "#8c908c",
        "dash": true,
        "width": 1.2
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P（密度=3t）",
        "draggable": true,
        "color": "#b07d2b"
      },
      {
        "x": 0,
        "y": 0,
        "label": "m=0",
        "draggable": false,
        "hollow": true,
        "color": "#6b7473"
      },
      {
        "x": 1.55,
        "y": 1.35,
        "label": "M=3",
        "draggable": false,
        "color": "#9a3f2d"
      },
      {
        "x": 0.775,
        "y": 0.675,
        "label": "中心 f=1.5",
        "draggable": false,
        "hollow": true,
        "color": "#285586"
      }
    ],
    "texts": [
      {
        "at": [
          0.85,
          1.55
        ],
        "text": "0≤f≤3，平均密度 1.5 在中心取到",
        "anchor": "middle",
        "size": 11.5,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-三重积分的计算",
    "xRange": [
      -0.15,
      2.35
    ],
    "yRange": [
      -0.35,
      4.65
    ],
    "caption": "以 r 为横轴、z 为纵轴看碗的剖面：碗壁 z=r²，碗口 z=4（r=2）。高度 z 处的水平截面是半径 √z 的圆盘、面积 πz；拖动 r₀ 上下移动截面，截面法得 ∫₀⁴πz dz=8π。",
    "params": [
      {
        "key": "r0",
        "label": "截面半径 r₀",
        "min": 0.2,
        "max": 1.9,
        "step": 0.05,
        "value": 1.4
      }
    ],
    "curves": [
      {
        "expr": "x**2",
        "label": "碗壁 z=r²",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "areas": [
      {
        "upper": "4",
        "lower": "x**2",
        "from": 0,
        "to": 2,
        "label": "碗的剖面面积",
        "color": "#b07d2b"
      }
    ],
    "hlines": [
      {
        "y": 4,
        "label": "碗口 z=4",
        "color": "#285586"
      }
    ],
    "segments": [
      {
        "from": [
          "0",
          "r0**2"
        ],
        "to": [
          "r0",
          "r0**2"
        ],
        "label": "截面半径 √z₀",
        "labelAt": [
          "0.55*r0",
          "r0**2+0.16"
        ],
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          "0",
          "r0**2"
        ],
        "to": [
          "2.2",
          "r0**2"
        ],
        "label": "z=z₀",
        "labelAt": [
          "1.85",
          "r0**2+0.16"
        ],
        "color": "#9a3f2d",
        "dash": true,
        "width": 1.2
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "r0",
        "label": "碗壁点 (r₀, r₀²)",
        "draggable": true,
        "color": "#1e5c58"
      }
    ],
    "texts": [
      {
        "at": [
          1.15,
          4.42
        ],
        "text": "截面法：∫₀⁴ f(z)·πz dz（截面圆盘半径 √z、面积 πz）",
        "anchor": "middle",
        "size": 11.5,
        "color": "#3d4a4e"
      },
      {
        "at": [
          1.55,
          0.42
        ],
        "text": "投影法：r²≤z≤4",
        "anchor": "middle",
        "size": 11.5,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-曲面面积的计算",
    "xRange": [
      -0.08,
      1.35
    ],
    "yRange": [
      -0.12,
      1.62
    ],
    "caption": "把 z=x²+y² 的浅碟沿径向切开：z=r²，切线斜率 2r。投影小段 Δr 对应的曲面小段长为 √(1+4r²)Δr，所以面积放大因子 √(1+z_x²+z_y²)=√(1+4r²)；碟心为 1，碟口 r=1 处为 √5≈2.236。",
    "params": [
      {
        "key": "r0",
        "label": "径向位置 r₀",
        "min": 0.1,
        "max": 0.9,
        "step": 0.02,
        "value": 0.6
      }
    ],
    "curves": [
      {
        "expr": "x**2",
        "label": "径向剖面 z=r²",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "vlines": [
      {
        "x": 1,
        "label": "碟口 r=1",
        "color": "#285586"
      }
    ],
    "segments": [
      {
        "from": [
          "r0",
          "r0**2"
        ],
        "to": [
          "r0+0.25",
          "r0**2"
        ],
        "label": "Δr（投影）",
        "labelAt": [
          "r0+0.125",
          "r0**2-0.09"
        ],
        "color": "#6b7473",
        "dash": true,
        "width": 1.4
      },
      {
        "from": [
          "r0+0.25",
          "r0**2"
        ],
        "to": [
          "r0+0.25",
          "r0**2+2*r0*0.25"
        ],
        "label": "2rΔr",
        "labelAt": [
          "r0+0.29",
          "r0**2+r0*0.25+0.04"
        ],
        "color": "#285586",
        "width": 1.6
      },
      {
        "from": [
          "r0",
          "r0**2"
        ],
        "to": [
          "r0+0.25",
          "r0**2+2*r0*0.25"
        ],
        "label": "ΔS=√(1+4r²)Δr",
        "labelAt": [
          "r0+0.26",
          "r0**2+2*r0*0.25+0.08"
        ],
        "color": "#9a3f2d",
        "width": 2.2
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "r0",
        "label": "P（斜率 2r₀）",
        "draggable": true,
        "color": "#1e5c58"
      }
    ],
    "texts": [
      {
        "at": [
          0.62,
          1.52
        ],
        "text": "ΔS/Δσ = √(1+z_x²+z_y²) = √(1+4r²)",
        "anchor": "middle",
        "size": 11.5,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.62,
          1.38
        ],
        "text": "r=0 时放大因子 1；r=1 时 √5≈2.236",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-重积分应用：质心",
    "xRange": [
      -2.55,
      2.55
    ],
    "yRange": [
      -0.35,
      2.55
    ],
    "caption": "均匀半圆薄片 x²+y²≤a²、y≥0 关于 y 轴对称，所以 x̄=0；质心在对称轴上，ȳ=4a/(3π)≈0.425a，比圆心高。拖动 a 改变半径、拖动 P 沿半圆弧移动，观察质心始终在 y 轴上。",
    "params": [
      {
        "key": "a",
        "label": "半径 a",
        "min": 0.8,
        "max": 2.2,
        "step": 0.05,
        "value": 2
      },
      {
        "key": "t0",
        "label": "P 的位置角 t",
        "min": 0.05,
        "max": 3.09,
        "step": 0.02,
        "value": 1.9
      }
    ],
    "paramCurves": [
      {
        "xExpr": "a*cos(t)",
        "yExpr": "a*sin(t)",
        "tRange": [
          0,
          3.1416
        ],
        "label": "半圆边界 x²+y²=a²，y≥0",
        "color": "#1e5c58",
        "samples": 240
      },
      {
        "xExpr": "0",
        "yExpr": "t*4*a/3.1416",
        "tRange": [
          0,
          1
        ],
        "label": "质心高度 4a/(3π)",
        "color": "#9a3f2d",
        "dash": true,
        "width": 1.8,
        "samples": 50
      }
    ],
    "segments": [
      {
        "from": [
          "-a",
          "0"
        ],
        "to": [
          "a",
          "0"
        ],
        "label": "直径 2a",
        "labelAt": [
          "0.7",
          "-0.16"
        ],
        "color": "#1e5c58",
        "width": 2.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "a*cos(t0)",
          "a*sin(t0)"
        ],
        "label": "a",
        "labelAt": [
          "0.5*a*cos(t0)+0.12",
          "0.5*a*sin(t0)+0.08"
        ],
        "color": "#285586",
        "dash": true,
        "width": 1.3
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P",
        "draggable": true,
        "color": "#285586"
      },
      {
        "paramCurve": 1,
        "t": 1,
        "label": "质心 G(0, 4a/3π)",
        "draggable": false,
        "color": "#9a3f2d"
      },
      {
        "x": 0,
        "y": 0,
        "label": "O",
        "draggable": false,
        "hollow": true,
        "color": "#6b7473"
      }
    ],
    "texts": [
      {
        "at": [
          0,
          2.4
        ],
        "text": "对称 ⇒ x̄=0；ȳ=4a/(3π)≈0.425a",
        "anchor": "middle",
        "size": 11.5,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-重积分应用：转动惯量",
    "xRange": [
      -2.6,
      2.8
    ],
    "yRange": [
      -2.45,
      2.75
    ],
    "caption": "均匀圆盘（半径 a=2）分成同心细圆环：半径 r 处一环面积≈2πr dr，对转轴贡献≈r²·2πρr dr。拖动 r₀ 向外移动高亮细环，会看到每环的贡献按 r³ 增长，外缘主导总转动惯量 I_z=½Ma²。",
    "params": [
      {
        "key": "r0",
        "label": "细圆环半径 r₀",
        "min": 0.3,
        "max": 1.75,
        "step": 0.05,
        "value": 1.2
      },
      {
        "key": "t0",
        "label": "P 的位置角 t",
        "min": 0.1,
        "max": 6.18,
        "step": 0.02,
        "value": 0.8
      }
    ],
    "areas": [
      {
        "upper": "sqrt(max(0,4-x**2))",
        "lower": "-sqrt(max(0,4-x**2))",
        "from": -2,
        "to": 2,
        "label": "圆盘的面积",
        "color": "#285586"
      }
    ],
    "paramCurves": [
      {
        "xExpr": "r0*cos(t)",
        "yExpr": "r0*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "细圆环 r=r₀（面积≈2πr dr）",
        "color": "#9a3f2d",
        "samples": 200
      }
    ],
    "circles": [
      {
        "center": [
          0,
          0
        ],
        "r": 2,
        "label": "圆盘 a=2",
        "labelAt": [
          0,
          -2.25
        ],
        "color": "#285586",
        "fill": true,
        "fillOpacity": 0.07,
        "width": 1.6
      },
      {
        "center": [
          0,
          0
        ],
        "r": 0.5,
        "color": "#6b7473",
        "dash": true,
        "width": 1
      },
      {
        "center": [
          0,
          0
        ],
        "r": 1,
        "color": "#6b7473",
        "dash": true,
        "width": 1.1
      },
      {
        "center": [
          0,
          0
        ],
        "r": 1.5,
        "color": "#6b7473",
        "dash": true,
        "width": 1.1
      },
      {
        "center": [
          0,
          0
        ],
        "r": "r0+0.16",
        "color": "#9a3f2d",
        "dash": true,
        "width": 1.2
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "r0*cos(t0)",
          "r0*sin(t0)"
        ],
        "label": "r₀",
        "labelAt": [
          "0.5*r0*cos(t0)+0.1",
          "0.5*r0*sin(t0)+0.1"
        ],
        "color": "#b07d2b",
        "arrow": true,
        "width": 1.8
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P（距轴 r₀）",
        "draggable": true,
        "color": "#285586"
      }
    ],
    "texts": [
      {
        "at": [
          0.1,
          2.58
        ],
        "text": "I_z=∫₀ᵃ r²·2πρr dr=½Ma²（外圈 r 大的环贡献按 r³ 增长）",
        "anchor": "middle",
        "size": 11.5,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-重积分应用：引力",
    "xRange": [
      -1.75,
      1.75
    ],
    "yRange": [
      -1.45,
      2.6
    ],
    "caption": "球体截面（半径 1）对 z 轴上 P₀(0,0,2) 处质点的引力：上下各取一质量元 dm，上方更近所以拉力更强；水平分量成对抵消，净引力沿 z 轴向下，大小 GmM/r₀²（r₀=2）。拖动 dm 看两段距离的变化。",
    "params": [
      {
        "key": "t0",
        "label": "质量元方向角 t",
        "min": 0.25,
        "max": 2.9,
        "step": 0.02,
        "value": 1.0
      }
    ],
    "paramCurves": [
      {
        "xExpr": "cos(t)",
        "yExpr": "sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "球体截面 x²+z²=1",
        "color": "#1e5c58",
        "samples": 240
      }
    ],
    "areas": [
      {
        "upper": "sqrt(max(0,1-x**2))",
        "lower": "-sqrt(max(0,1-x**2))",
        "from": -1,
        "to": 1,
        "label": "球体截面面积",
        "color": "#1e5c58"
      }
    ],
    "vlines": [
      {
        "x": 0,
        "label": "z 轴（对称轴）",
        "color": "#6b7473"
      }
    ],
    "segments": [
      {
        "from": [
          "0",
          "2"
        ],
        "to": [
          "cos(t0)",
          "sin(t0)"
        ],
        "label": "r₁（近）",
        "labelAt": [
          "0.45*cos(t0)+0.1",
          "2-0.55*(2-sin(t0))"
        ],
        "color": "#9a3f2d",
        "arrow": true,
        "width": 1.6
      },
      {
        "from": [
          "0",
          "2"
        ],
        "to": [
          "-cos(t0)",
          "-sin(t0)"
        ],
        "label": "r₂（远）",
        "labelAt": [
          "-0.5*cos(t0)+0.1",
          "2-0.5*(2+sin(t0))"
        ],
        "color": "#285586",
        "arrow": true,
        "dash": true,
        "width": 1.6
      },
      {
        "from": [
          "0",
          "2"
        ],
        "to": [
          "0",
          "1.3"
        ],
        "label": "净引力 F_z<0",
        "labelAt": [
          "0.04",
          "1.65"
        ],
        "color": "#b07d2b",
        "arrow": true,
        "width": 2.2
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "dm",
        "draggable": true,
        "color": "#9a3f2d"
      },
      {
        "x": 0,
        "y": 2,
        "label": "P₀(0,0,2)",
        "draggable": false,
        "color": "#285586"
      }
    ],
    "texts": [
      {
        "at": [
          0,
          2.48
        ],
        "text": "F_x=F_y=0（对称抵消）；上近下远 ⇒ 净引力沿 z 轴向下",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-对弧长的曲线积分概念",
    "title": "对弧长的曲线积分概念",
    "xRange": [
      -0.35,
      2.25
    ],
    "yRange": [
      -0.45,
      4.4
    ],
    "caption": "曲线 L 上任取小弧段 Δs，取点 (ξ,η) 后小段质量 ≈ f(ξ,η)·Δs；拖动 P 观察 Δs 由弧长量得恒为正，与从哪头走向哪头无关。",
    "params": [
      {
        "key": "t0",
        "label": "P 的横坐标",
        "min": 0.2,
        "max": 1.8,
        "value": 1.0,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "x**2",
        "label": "曲线 L（线密度 f）",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "t0",
        "label": "P(ξ,η)",
        "draggable": true,
        "tangent": true,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          "t0-0.18",
          "(t0-0.18)**2"
        ],
        "to": [
          "t0+0.18",
          "(t0+0.18)**2"
        ],
        "label": "Δs（小弧段拉直）",
        "labelAt": [
          "t0+0.02",
          "t0**2+0.32"
        ],
        "color": "#9a3f2d",
        "width": 2.6
      }
    ],
    "texts": [
      {
        "at": [
          0.12,
          3.7
        ],
        "text": "Δm ≈ f(ξ,η)·Δs",
        "anchor": "start",
        "size": 13,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.12,
          3.25
        ],
        "text": "ds 恒正：与走向无关",
        "anchor": "start",
        "size": 12,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-对弧长的曲线积分定义",
    "title": "对弧长的曲线积分定义",
    "xRange": [
      -0.25,
      2.35
    ],
    "yRange": [
      -0.4,
      4.7
    ],
    "caption": "把曲线分成小段，每段用弦近似弧（以直代曲），取点 (ξᵢ,ηᵢ) 后 ∫_L f ds 就是 Σ f(ξᵢ,ηᵢ)Δsᵢ 的极限；拖动 P 观察小弧段被拉直成弦。",
    "params": [
      {
        "key": "t0",
        "label": "P 的横坐标",
        "min": 0.25,
        "max": 2.0,
        "value": 1.0,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "x**2",
        "label": "曲线 L：y = x²",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "t0",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          0.5,
          0.25
        ],
        "color": "#6b7473",
        "dash": true,
        "width": 1.4
      },
      {
        "from": [
          0.5,
          0.25
        ],
        "to": [
          1,
          1
        ],
        "color": "#6b7473",
        "dash": true,
        "width": 1.4
      },
      {
        "from": [
          1,
          1
        ],
        "to": [
          1.5,
          2.25
        ],
        "color": "#6b7473",
        "dash": true,
        "width": 1.4
      },
      {
        "from": [
          1.5,
          2.25
        ],
        "to": [
          2,
          4
        ],
        "color": "#6b7473",
        "dash": true,
        "width": 1.4
      },
      {
        "from": [
          "t0-0.22",
          "(t0-0.22)**2"
        ],
        "to": [
          "t0+0.22",
          "(t0+0.22)**2"
        ],
        "label": "Δsᵢ（弦≈弧）",
        "labelAt": [
          "t0",
          "t0**2+0.38"
        ],
        "color": "#9a3f2d",
        "width": 2.6
      }
    ],
    "texts": [
      {
        "at": [
          1.15,
          4.42
        ],
        "text": "∫_L f ds = lim Σ f(ξᵢ,ηᵢ)Δsᵢ",
        "anchor": "middle",
        "size": 13,
        "color": "#3d4a4e"
      },
      {
        "at": [
          1.15,
          4.08
        ],
        "text": "弧段越短，弦越贴近弧",
        "anchor": "middle",
        "size": 12,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-对弧长的曲线积分性质",
    "title": "对弧长的曲线积分性质",
    "xRange": [
      -1.4,
      1.4
    ],
    "yRange": [
      -1.45,
      1.45
    ],
    "caption": "圆上关于 y 轴对称的两点 x 互为相反数，f=x 的正负质量抵消：∮_L x ds=0；拖动 P 观察对称点，且对弧长积分换向不变号。",
    "params": [
      {
        "key": "t0",
        "label": "P 的方位角 t",
        "min": 0.1,
        "max": 6.18,
        "value": 0.9,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "cos(t)",
        "yExpr": "sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "L：x² + y² = 1",
        "color": "#1e5c58",
        "samples": 300,
        "width": 2.6
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#1e5c58"
      }
    ],
    "circles": [
      {
        "center": [
          "-cos(t0)",
          "sin(t0)"
        ],
        "r": 0.055,
        "label": "Q",
        "labelAt": [
          "-cos(t0)",
          "sin(t0)+0.15"
        ],
        "color": "#9a3f2d",
        "fill": true,
        "fillOpacity": 0.9,
        "width": 1.5
      }
    ],
    "vlines": [
      {
        "x": 0,
        "label": "对称轴 y 轴",
        "color": "#6b7473"
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "cos(t0)",
          "sin(t0)"
        ],
        "label": "f(P)=x",
        "labelAt": [
          "cos(t0)/2",
          "sin(t0)/2+0.13"
        ],
        "color": "#285586",
        "dash": true,
        "width": 1.8
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "-cos(t0)",
          "sin(t0)"
        ],
        "label": "f(Q)=−x",
        "labelAt": [
          "-cos(t0)/2",
          "sin(t0)/2+0.13"
        ],
        "color": "#9a3f2d",
        "dash": true,
        "width": 1.8
      }
    ],
    "texts": [
      {
        "at": [
          0,
          1.28
        ],
        "text": "f = x：关于 y 轴对称的两点互为相反数",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          -1.28
        ],
        "text": "∮_L x ds = 0，且 ∫_{L⁻} f ds = ∫_L f ds",
        "anchor": "middle",
        "size": 12,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-对弧长的曲线积分计算",
    "title": "对弧长的曲线积分计算",
    "xRange": [
      -0.18,
      1.32
    ],
    "yRange": [
      -0.22,
      1.78
    ],
    "caption": "抛物线 y=x² 上取点 P，局部直角三角形给出 dx、dy 与斜边 ds=√(dx²+dy²)=√(1+4x²)dx；拖动 P 观察 ds 随 x 变化，积分 ∫_L √y ds=(5√5−1)/12。",
    "params": [
      {
        "key": "t0",
        "label": "P 的横坐标 x",
        "min": 0.05,
        "max": 0.8,
        "value": 0.45,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "x**2",
        "label": "y = x²，0 ≤ x ≤ 1",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "vlines": [
      {
        "x": 1,
        "label": "x = 1",
        "color": "#b07d2b"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "t0",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#1e5c58"
      },
      {
        "x": 0,
        "y": 0,
        "label": "O(0,0)",
        "draggable": false
      },
      {
        "x": 1,
        "y": 1,
        "label": "B(1,1)",
        "draggable": false
      }
    ],
    "segments": [
      {
        "from": [
          "t0",
          "t0**2"
        ],
        "to": [
          "t0+0.18",
          "t0**2"
        ],
        "label": "dx",
        "labelAt": [
          "t0+0.09",
          "t0**2-0.09"
        ],
        "color": "#285586",
        "width": 1.8
      },
      {
        "from": [
          "t0+0.18",
          "t0**2"
        ],
        "to": [
          "t0+0.18",
          "(t0+0.18)**2"
        ],
        "label": "dy",
        "labelAt": [
          "t0+0.25",
          "t0**2+0.07"
        ],
        "color": "#285586",
        "width": 1.8
      },
      {
        "from": [
          "t0",
          "t0**2"
        ],
        "to": [
          "t0+0.18",
          "(t0+0.18)**2"
        ],
        "label": "ds",
        "labelAt": [
          "t0+0.32",
          "t0**2+0.06"
        ],
        "color": "#9a3f2d",
        "width": 2.4
      }
    ],
    "texts": [
      {
        "at": [
          0.62,
          1.62
        ],
        "text": "ds = √(dx² + dy²) = √(1 + 4x²) dx",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.62,
          1.4
        ],
        "text": "∫_L √y ds = (5√5 − 1)/12",
        "anchor": "middle",
        "size": 12,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-对坐标的曲线积分概念",
    "title": "对坐标的曲线积分概念",
    "xRange": [
      -0.15,
      1.35
    ],
    "yRange": [
      -0.15,
      1.35
    ],
    "caption": "力 F=(1,0) 与曲线切向 ds 成角 θ，只有切向投影做功：dW=F·ds=P dx+Q dy；拖动 P 观察夹角变化，反向走时 ds 取反、功变号。",
    "params": [
      {
        "key": "t0",
        "label": "P 的横坐标 x",
        "min": 0.15,
        "max": 0.9,
        "value": 0.5,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "x**2",
        "label": "L：y = x²，A→B",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "t0",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#1e5c58"
      },
      {
        "x": 0,
        "y": 0,
        "label": "A(0,0)",
        "draggable": false
      },
      {
        "x": 1,
        "y": 1,
        "label": "B(1,1)",
        "draggable": false
      }
    ],
    "segments": [
      {
        "from": [
          0.12,
          0.3
        ],
        "to": [
          0.36,
          0.3
        ],
        "arrow": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          0.12,
          0.7
        ],
        "to": [
          0.36,
          0.7
        ],
        "arrow": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          0.5,
          0.5
        ],
        "to": [
          0.74,
          0.5
        ],
        "arrow": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          0.7,
          0.95
        ],
        "to": [
          0.94,
          0.95
        ],
        "arrow": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          0.15,
          0.0225
        ],
        "to": [
          0.35,
          0.1225
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.2
      },
      {
        "from": [
          0.65,
          0.4225
        ],
        "to": [
          0.85,
          0.7225
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.2
      },
      {
        "from": [
          "t0",
          "t0**2"
        ],
        "to": [
          "t0+0.35",
          "t0**2"
        ],
        "label": "F=(1,0)",
        "labelAt": [
          "t0+0.17",
          "t0**2+0.1"
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          "t0",
          "t0**2"
        ],
        "to": [
          "t0+0.45/sqrt(1+4*t0**2)",
          "t0**2+0.9*t0/sqrt(1+4*t0**2)"
        ],
        "label": "ds",
        "labelAt": [
          "t0+0.45/sqrt(1+4*t0**2)+0.04",
          "t0**2+0.9*t0/sqrt(1+4*t0**2)+0.08"
        ],
        "arrow": true,
        "color": "#285586",
        "width": 2.2
      }
    ],
    "texts": [
      {
        "at": [
          0.68,
          1.3
        ],
        "text": "dW = F·ds = P dx + Q dy",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.68,
          1.16
        ],
        "text": "沿 L：W = ∫_L dx = 1",
        "anchor": "middle",
        "size": 12,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-对坐标的曲线积分性质",
    "title": "对坐标的曲线积分性质",
    "xRange": [
      -0.15,
      1.45
    ],
    "yRange": [
      -0.42,
      1.35
    ],
    "caption": "折线 O→A→B 上 ∫ x dy + y dx = 0 + 1 = 1：y=0 段 dy=0，x=1 段 dx=0；拖动 P 沿路径移动，反向 B→A→O 时积分变号为 −1。",
    "params": [
      {
        "key": "s",
        "label": "P 沿路径的位置",
        "min": 0,
        "max": 2,
        "value": 0.7,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "min(t,1)",
        "yExpr": "max(0,t-1)",
        "tRange": [
          0,
          2
        ],
        "label": "折线路径 O→A→B",
        "color": "#1e5c58",
        "samples": 200,
        "width": 2.6
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "s",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#9a3f2d"
      },
      {
        "x": 0,
        "y": 0,
        "label": "O(0,0)",
        "draggable": false
      },
      {
        "x": 1,
        "y": 0,
        "label": "A(1,0)",
        "draggable": false
      },
      {
        "x": 1,
        "y": 1,
        "label": "B(1,1)",
        "draggable": false
      }
    ],
    "segments": [
      {
        "from": [
          0.05,
          0
        ],
        "to": [
          0.45,
          0
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.4
      },
      {
        "from": [
          0.5,
          0
        ],
        "to": [
          0.95,
          0
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.4
      },
      {
        "from": [
          1,
          0.05
        ],
        "to": [
          1,
          0.45
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.4
      },
      {
        "from": [
          1,
          0.5
        ],
        "to": [
          1,
          0.95
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.4
      },
      {
        "from": [
          0.9,
          -0.2
        ],
        "to": [
          0.1,
          -0.2
        ],
        "label": "反向 B→A→O",
        "labelAt": [
          0.5,
          -0.33
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "dash": true,
        "width": 2
      }
    ],
    "texts": [
      {
        "at": [
          0.62,
          1.28
        ],
        "text": "正向 O→A→B：W = 0 + 1 = 1",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.62,
          1.14
        ],
        "text": "可加性：整条路径 = 各段积分之和",
        "anchor": "middle",
        "size": 12,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-对坐标的曲线积分计算",
    "title": "对坐标的曲线积分计算",
    "xRange": [
      -0.18,
      1.28
    ],
    "yRange": [
      -1.2,
      1.2
    ],
    "caption": "按参数 y 移动点 P：x=y²，dx=2y dy，起点 A 对应 y=−1、终点 B 对应 y=1；小位移分解为 dx、dy，积分 ∫ xy dx = ∫ 2y⁴ dy = 4/5。",
    "params": [
      {
        "key": "t0",
        "label": "参数 y",
        "min": -0.9,
        "max": 0.78,
        "value": 0.45,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "t**2",
        "yExpr": "t",
        "tRange": [
          -1,
          1
        ],
        "label": "L：x = y²，A(1,−1)→B(1,1)",
        "color": "#1e5c58",
        "samples": 300,
        "width": 2.6
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#9a3f2d"
      },
      {
        "x": 1,
        "y": -1,
        "label": "A(1,−1)",
        "draggable": false
      },
      {
        "x": 1,
        "y": 1,
        "label": "B(1,1)",
        "draggable": false
      }
    ],
    "segments": [
      {
        "from": [
          "t0**2",
          "t0"
        ],
        "to": [
          "(t0+0.22)**2",
          "t0"
        ],
        "label": "dx",
        "labelAt": [
          "(t0+0.22)**2",
          "t0-0.12"
        ],
        "color": "#285586",
        "width": 1.8
      },
      {
        "from": [
          "(t0+0.22)**2",
          "t0"
        ],
        "to": [
          "(t0+0.22)**2",
          "t0+0.22"
        ],
        "label": "dy",
        "labelAt": [
          "(t0+0.22)**2+0.09",
          "t0+0.11"
        ],
        "color": "#285586",
        "width": 1.8
      },
      {
        "from": [
          "t0**2",
          "t0"
        ],
        "to": [
          "(t0+0.22)**2",
          "t0+0.22"
        ],
        "label": "ds",
        "labelAt": [
          "(t0+0.22)**2+0.02",
          "t0+0.27"
        ],
        "color": "#9a3f2d",
        "width": 2.4
      },
      {
        "from": [
          0.64,
          -0.8
        ],
        "to": [
          0.36,
          -0.6
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.2
      },
      {
        "from": [
          0.0625,
          0.25
        ],
        "to": [
          0.25,
          0.5
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.2
      }
    ],
    "texts": [
      {
        "at": [
          0.52,
          1.08
        ],
        "text": "取 y 为参数：x = y²，dx = 2y dy",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.52,
          0.94
        ],
        "text": "∫_L xy dx = ∫ 2y⁴ dy = 4/5",
        "anchor": "middle",
        "size": 12,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-两类曲线积分的关系",
    "title": "两类曲线积分的关系",
    "xRange": [
      -0.28,
      1.28
    ],
    "yRange": [
      -0.28,
      1.28
    ],
    "caption": "第一象限单位圆弧上，T=(cosα,cosβ)=(−sin t,cos t)，故 dx=cosα ds、dy=cosβ ds，两类曲线积分由此互化；拖动 P 观察 dx、dy 是 ds 沿两坐标轴的投影。",
    "params": [
      {
        "key": "t0",
        "label": "P 的方位角 t",
        "min": 0.1,
        "max": 1.3,
        "value": 0.7,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "cos(t)",
        "yExpr": "sin(t)",
        "tRange": [
          0,
          1.5708
        ],
        "label": "L：第一象限单位圆弧",
        "color": "#1e5c58",
        "samples": 200,
        "width": 2.8
      },
      {
        "xExpr": "cos(t)",
        "yExpr": "sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "单位圆 x² + y² = 1",
        "color": "#6b7473",
        "dash": true,
        "samples": 300,
        "width": 1.4
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#9a3f2d"
      },
      {
        "x": 1,
        "y": 0,
        "label": "A(1,0)",
        "draggable": false
      },
      {
        "x": 0,
        "y": 1,
        "label": "B(0,1)",
        "draggable": false
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "cos(t0)",
          "sin(t0)"
        ],
        "color": "#6b7473",
        "dash": true,
        "width": 1.6
      },
      {
        "from": [
          "cos(t0)",
          "sin(t0)"
        ],
        "to": [
          "cos(t0)-0.35*sin(t0)",
          "sin(t0)+0.35*cos(t0)"
        ],
        "label": "T·ds（切向）",
        "labelAt": [
          "cos(t0)-0.42*sin(t0)",
          "sin(t0)+0.42*cos(t0)+0.03"
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          "cos(t0)",
          "sin(t0)"
        ],
        "to": [
          "cos(t0)-0.35*sin(t0)",
          "sin(t0)"
        ],
        "label": "dx=cosα·ds",
        "labelAt": [
          "cos(t0)-0.175*sin(t0)",
          "sin(t0)-0.1"
        ],
        "color": "#285586",
        "width": 1.8
      },
      {
        "from": [
          "cos(t0)-0.35*sin(t0)",
          "sin(t0)"
        ],
        "to": [
          "cos(t0)-0.35*sin(t0)",
          "sin(t0)+0.35*cos(t0)"
        ],
        "label": "dy=cosβ·ds",
        "labelAt": [
          "cos(t0)-0.35*sin(t0)+0.17",
          "sin(t0)+0.175*cos(t0)"
        ],
        "color": "#285586",
        "width": 1.8
      }
    ],
    "texts": [
      {
        "at": [
          0.55,
          1.18
        ],
        "text": "T = (cosα, cosβ) = (−sin t, cos t)",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.62,
          -0.16
        ],
        "text": "P dx + Q dy = (P cosα + Q cosβ) ds",
        "anchor": "middle",
        "size": 12,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-平面上曲线积分与路径无关的条件",
    "title": "平面上曲线积分与路径无关的条件",
    "xRange": [
      -0.18,
      1.22
    ],
    "yRange": [
      -0.32,
      1.08
    ],
    "caption": "保守场 F=(2x,2y) 的势函数 u=x²+y²；L₁（直线）与 L₂（弯曲路径）都从 A(0,0) 到 B(1,0)，拖动 c 改变弯曲程度，功始终等于 u(B)−u(A)=1。",
    "params": [
      {
        "key": "c",
        "label": "路径弯曲 c",
        "min": 0,
        "max": 0.8,
        "value": 0.55,
        "step": 0.05
      },
      {
        "key": "p",
        "label": "P 的横坐标",
        "min": 0.08,
        "max": 0.92,
        "value": 0.55,
        "step": 0.02
      }
    ],
    "curves": [
      {
        "expr": "c*x*(1-x)",
        "label": "路径 L₂：y = c x(1 − x)",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "paramCurves": [
      {
        "xExpr": "t",
        "yExpr": "0",
        "tRange": [
          0,
          1
        ],
        "label": "路径 L₁：y = 0",
        "color": "#285586",
        "samples": 100,
        "width": 2.6
      }
    ],
    "areas": [
      {
        "upper": "c*x*(1-x)",
        "lower": "0",
        "from": 0,
        "to": 1,
        "label": "两路径之间",
        "color": "#b07d2b"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "p",
        "label": "P（L₂ 上）",
        "draggable": true,
        "tangent": true,
        "color": "#1e5c58"
      },
      {
        "x": 0,
        "y": 0,
        "label": "A(0,0)",
        "draggable": false
      },
      {
        "x": 1,
        "y": 0,
        "label": "B(1,0)",
        "draggable": false
      }
    ],
    "circles": [
      {
        "center": [
          0,
          0
        ],
        "r": 0.55,
        "label": "等势线 u=0.30",
        "labelAt": [
          0.3,
          0.5
        ],
        "color": "#6b7473",
        "dash": true,
        "fill": false,
        "width": 1.4
      },
      {
        "center": [
          0,
          0
        ],
        "r": 1,
        "label": "等势线 u=1",
        "labelAt": [
          0.72,
          0.72
        ],
        "color": "#b07d2b",
        "dash": true,
        "fill": false,
        "width": 1.6
      }
    ],
    "segments": [
      {
        "from": [
          0.15,
          0.5
        ],
        "to": [
          0.1875,
          0.625
        ],
        "arrow": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          0.4,
          0.8
        ],
        "to": [
          0.5,
          1.0
        ],
        "arrow": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          0.62,
          0.55
        ],
        "to": [
          0.775,
          0.6875
        ],
        "arrow": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          0.85,
          0.72
        ],
        "to": [
          1.0625,
          0.9
        ],
        "arrow": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          0.25,
          0.3
        ],
        "to": [
          0.3125,
          0.375
        ],
        "arrow": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          0.4,
          0
        ],
        "to": [
          0.55,
          0
        ],
        "arrow": true,
        "color": "#285586",
        "width": 2.2
      },
      {
        "from": [
          "0.6",
          "0.24*c"
        ],
        "to": [
          "0.72",
          "0.2016*c"
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.2
      }
    ],
    "texts": [
      {
        "at": [
          0.62,
          1.0
        ],
        "text": "势函数 u = x² + y²，W = u(B) − u(A) = 1",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.62,
          -0.24
        ],
        "text": "两条路径都从 A(0,0) 到 B(1,0)",
        "anchor": "middle",
        "size": 12,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-格林公式引入",
    "title": "格林公式引入",
    "xRange": [
      -1.72,
      1.72
    ],
    "yRange": [
      -1.72,
      1.72
    ],
    "caption": "沿区域 D 的边界逆时针走一圈，D 始终在行进方向的左侧，这就是格林公式要求的正向；拖动 P 让切向量沿边界移动，观察方向与区域的位置。",
    "params": [
      {
        "key": "t0",
        "label": "P 的方位角 t",
        "min": 0,
        "max": 6.283,
        "value": 1.0,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "1.45*cos(t)",
        "yExpr": "1.45*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "正向边界 L（逆时针）",
        "color": "#1e5c58",
        "samples": 300,
        "width": 2.8
      }
    ],
    "circles": [
      {
        "center": [
          0,
          0
        ],
        "r": 1.45,
        "label": "区域 D",
        "labelAt": [
          0,
          0.55
        ],
        "color": "#285586",
        "fill": true,
        "fillOpacity": 0.12,
        "width": 1.8
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          "1.45*cos(t0)",
          "1.45*sin(t0)"
        ],
        "to": [
          "1.45*cos(t0)-0.5*sin(t0)",
          "1.45*sin(t0)+0.5*cos(t0)"
        ],
        "label": "行进方向 T",
        "labelAt": [
          "1.45*cos(t0)-0.6*sin(t0)",
          "1.45*sin(t0)+0.6*cos(t0)+0.05"
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2.4
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          "1.45*cos(t0)",
          "1.45*sin(t0)"
        ],
        "color": "#6b7473",
        "dash": true,
        "width": 1.6
      },
      {
        "from": [
          "1.45*cos(0.4)",
          "1.45*sin(0.4)"
        ],
        "to": [
          "1.45*cos(0.65)",
          "1.45*sin(0.65)"
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.2
      },
      {
        "from": [
          "1.45*cos(2.0)",
          "1.45*sin(2.0)"
        ],
        "to": [
          "1.45*cos(2.25)",
          "1.45*sin(2.25)"
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.2
      },
      {
        "from": [
          "1.45*cos(3.6)",
          "1.45*sin(3.6)"
        ],
        "to": [
          "1.45*cos(3.85)",
          "1.45*sin(3.85)"
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.2
      },
      {
        "from": [
          "1.45*cos(5.2)",
          "1.45*sin(5.2)"
        ],
        "to": [
          "1.45*cos(5.45)",
          "1.45*sin(5.45)"
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.2
      }
    ],
    "texts": [
      {
        "at": [
          0,
          1.6
        ],
        "text": "沿 L 行进时区域 D 始终在左手边（逆时针）",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          -1.6
        ],
        "text": "正向：逆时针；顺时针需加负号",
        "anchor": "middle",
        "size": 12,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-格林公式",
    "title": "格林公式",
    "xRange": [
      -0.45,
      4.45
    ],
    "yRange": [
      -0.75,
      2.55
    ],
    "caption": "上半圆 y=√(4x−x²) 从 O(0,0) 到 A(4,0) 是顺时针弧；补上沿 x 轴的 AO 合成顺时针闭曲线，用格林公式加负号，再减去 AO 段积分 −64/3。",
    "params": [
      {
        "key": "t0",
        "label": "P 的参数 t",
        "min": 0.1,
        "max": 3.04,
        "value": 1.2,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "2-2*cos(t)",
        "yExpr": "2*sin(t)",
        "tRange": [
          0,
          3.1416
        ],
        "label": "L：上半圆 O→A（顺时针）",
        "color": "#1e5c58",
        "samples": 250,
        "width": 2.8
      }
    ],
    "areas": [
      {
        "upper": "sqrt(max(0, 4*x-x**2))",
        "lower": "0",
        "from": 0,
        "to": 4,
        "label": "D（上半圆盘）",
        "color": "#b07d2b"
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#9a3f2d"
      },
      {
        "x": 0,
        "y": 0,
        "label": "O(0,0)",
        "draggable": false
      },
      {
        "x": 4,
        "y": 0,
        "label": "A(4,0)",
        "draggable": false
      }
    ],
    "segments": [
      {
        "from": [
          4,
          0
        ],
        "to": [
          0,
          0
        ],
        "label": "补线 AO：A→O",
        "labelAt": [
          2,
          -0.4
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2.6
      },
      {
        "from": [
          "2",
          "0"
        ],
        "to": [
          "2-2*cos(t0)",
          "2*sin(t0)"
        ],
        "label": "r = 2",
        "labelAt": [
          "2-cos(t0)",
          "sin(t0)+0.12"
        ],
        "color": "#6b7473",
        "dash": true,
        "width": 1.6
      },
      {
        "from": [
          "2-2*cos(0.5)",
          "2*sin(0.5)"
        ],
        "to": [
          "2-2*cos(0.8)",
          "2*sin(0.8)"
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.2
      },
      {
        "from": [
          "2-2*cos(2.2)",
          "2*sin(2.2)"
        ],
        "to": [
          "2-2*cos(2.5)",
          "2*sin(2.5)"
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.2
      }
    ],
    "texts": [
      {
        "at": [
          2,
          2.4
        ],
        "text": "L + AO 为顺时针，D 在右侧 → 格林公式加负号",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          2,
          2.2
        ],
        "text": "∂Q/∂x − ∂P/∂y = −4，∮ = −∬_D(−4)dA = 8π",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          2,
          0.75
        ],
        "text": "补线 AO 上积分为 −64/3，故 ∫_L = 8π + 64/3",
        "anchor": "middle",
        "size": 12,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-用格林公式算平面图形面积",
    "title": "用格林公式算平面图形面积",
    "xRange": [
      -1.28,
      1.28
    ],
    "yRange": [
      -1.28,
      1.28
    ],
    "caption": "星形线 x=cos³t，y=sin³t 逆时针闭合；拖动 b 缩放，面积按 b² 变为 3πb²/8；拖动 P，半径 OP 扫过的小三角形面积为 ½(x dy − y dx)，绕一圈累加即总面积。",
    "params": [
      {
        "key": "b",
        "label": "缩放 b",
        "min": 0.4,
        "max": 1.15,
        "value": 1,
        "step": 0.05
      },
      {
        "key": "t0",
        "label": "P 的参数 t",
        "min": 0,
        "max": 6.25,
        "value": 0.8,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "b*cos(t)**3",
        "yExpr": "b*sin(t)**3",
        "tRange": [
          0,
          6.2832
        ],
        "label": "星形线 L：x = b cos³t，y = b sin³t",
        "color": "#1e5c58",
        "samples": 400,
        "width": 2.8
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P",
        "draggable": true,
        "tangent": true,
        "color": "#9a3f2d"
      },
      {
        "x": 0,
        "y": 0,
        "label": "O",
        "draggable": false
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "b*cos(t0)**3",
          "b*sin(t0)**3"
        ],
        "label": "r",
        "labelAt": [
          "0.55*b*cos(t0)**3+0.06",
          "0.55*b*sin(t0)**3+0.06"
        ],
        "color": "#285586",
        "dash": true,
        "width": 1.8
      }
    ],
    "polygons": [
      {
        "points": [
          [
            0,
            0
          ],
          [
            "b*cos(t0)**3",
            "b*sin(t0)**3"
          ],
          [
            "b*cos(t0+0.2)**3",
            "b*sin(t0+0.2)**3"
          ]
        ],
        "label": "dA",
        "labelAt": [
          "0.6*b*cos(t0)**3",
          "0.45*b*sin(t0)**3"
        ],
        "color": "#b07d2b",
        "fillOpacity": 0.35,
        "strokeOpacity": 0.85,
        "width": 1.4
      }
    ],
    "texts": [
      {
        "at": [
          0,
          1.18
        ],
        "text": "星形线所围面积 A = 3π b²/8（½∮(x dy − y dx)）",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          -1.18
        ],
        "text": "半径 OP 扫过的小三角形面积 = ½(x dy − y dx)",
        "anchor": "middle",
        "size": 12,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-对面积的曲面积分概念",
    "title": "对面积的曲面积分概念",
    "xRange": [
      -3,
      3
    ],
    "yRange": [
      -0.7,
      3.5
    ],
    "domain": [
      -0.7,
      3.5
    ],
    "caption": "拖动 x0 在曲面 z=0.5+0.25x² 上移动小块 ΔS、拖动 h 改变其大小：小块质量 ≈ f·ΔS，把所有小块求和得 M = ∬_Σ f dS。",
    "hint": "拖动 x0 移动小块位置，拖动 h 改变小块半宽；观察曲面小块、投影 dxdy 与质量元的关系。",
    "params": [
      {
        "key": "x0",
        "label": "x₀（小块位置）",
        "min": -2.2,
        "max": 2.2,
        "value": 1.5,
        "step": 0.05
      },
      {
        "key": "h",
        "label": "h（小块半宽）",
        "min": 0.1,
        "max": 0.5,
        "value": 0.3,
        "step": 0.02
      }
    ],
    "curves": [
      {
        "expr": "0.5+0.25*x**2",
        "label": "曲面 Σ 的截面 z=0.5+0.25x²",
        "color": "#1e5c58",
        "dash": false,
        "width": 2.6
      },
      {
        "expr": "0.5+0.25*x0**2+0.5*x0*(x-x0)",
        "label": "x₀ 处切线（切平面截面）",
        "color": "#9a3f2d",
        "dash": true,
        "width": 1.8
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P（面密度 f）",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "polygons": [
      {
        "points": [
          [
            "x0-h",
            "0.5+0.25*(x0-h)**2"
          ],
          [
            "x0+h",
            "0.5+0.25*(x0+h)**2"
          ],
          [
            "x0+h",
            "0.5+0.25*(x0-h)**2"
          ],
          [
            "x0-h",
            "0.5+0.25*(x0-h)**2"
          ]
        ],
        "label": "曲面小块 ΔS（侧视）",
        "labelAt": [
          "x0",
          "0.5+0.25*x0**2+0.28"
        ],
        "color": "#1e5c58",
        "fillOpacity": 0.2,
        "strokeOpacity": 0.8,
        "dash": false,
        "width": 1.5
      },
      {
        "points": [
          [
            "x0-h",
            "-0.5"
          ],
          [
            "x0+h",
            "-0.5"
          ],
          [
            "x0+h",
            "-0.25"
          ],
          [
            "x0-h",
            "-0.25"
          ]
        ],
        "label": "投影 dxdy（xOy 面上）",
        "labelAt": [
          "x0",
          "-0.62"
        ],
        "color": "#285586",
        "fillOpacity": 0.25,
        "strokeOpacity": 0.8,
        "dash": false,
        "width": 1.4
      }
    ],
    "segments": [
      {
        "from": [
          "x0-h",
          "0.5+0.25*(x0-h)**2"
        ],
        "to": [
          "x0-h",
          "-0.25"
        ],
        "arrow": false,
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          "x0+h",
          "0.5+0.25*(x0+h)**2"
        ],
        "to": [
          "x0+h",
          "-0.25"
        ],
        "arrow": false,
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      }
    ],
    "texts": [
      {
        "at": [
          0,
          3.18
        ],
        "text": "总质量 M = ∬_Σ f dS：把曲面切成小块 ΔS 求和",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          2.82
        ],
        "text": "小块质量 ≈ f·ΔS；dxdy 是它在 xOy 面的投影",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -2.85,
          2.98
        ],
        "text": "面密度 f 越大，同一小块越重",
        "anchor": "left",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-对面积的曲面积分性质",
    "title": "对面积的曲面积分性质",
    "xRange": [
      -2.6,
      2.6
    ],
    "yRange": [
      -3.2,
      3.7
    ],
    "domain": [
      -3.2,
      3.7
    ],
    "caption": "拖动 x0 同时移动上下对称的两点、拖动 a 改变密度数值：Σ 关于 xOy 面对称时，f 对 z 为奇函数则上下正负抵消、积分 0；偶函数则相加为 2 倍上半块。",
    "hint": "拖动 x0 改变对称点位置，拖动 a 改变面密度数值 A；观察 P⁺ 与 P⁻ 处 f 的符号及上下箭头。",
    "params": [
      {
        "key": "x0",
        "label": "x₀（对称点位置）",
        "min": -1.7,
        "max": 1.7,
        "value": 1.2,
        "step": 0.05
      },
      {
        "key": "a",
        "label": "A（面密度大小）",
        "min": 0.3,
        "max": 0.8,
        "value": 0.6,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "sqrt(4.84-x**2)",
        "label": "上半块 Σ⁺：f = +A",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "-sqrt(4.84-x**2)",
        "label": "下半块 Σ⁻：f = −A",
        "color": "#9a3f2d",
        "width": 2.6
      }
    ],
    "hlines": [
      {
        "y": 0,
        "label": "对称面 xOy",
        "color": "#6b7473"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P⁺：f=+A",
        "draggable": true,
        "color": "#1e5c58"
      },
      {
        "curve": 1,
        "xParam": "x0",
        "label": "P⁻：f=−A",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          "x0",
          0
        ],
        "to": [
          "x0",
          "sqrt(4.84-x0**2)"
        ],
        "arrow": false,
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          "x0",
          0
        ],
        "to": [
          "x0",
          "-sqrt(4.84-x0**2)"
        ],
        "arrow": false,
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          "x0",
          "sqrt(4.84-x0**2)"
        ],
        "to": [
          "x0",
          "sqrt(4.84-x0**2)+a"
        ],
        "label": "+A",
        "labelAt": [
          "x0+0.14",
          "sqrt(4.84-x0**2)+a/2"
        ],
        "arrow": true,
        "color": "#1e5c58",
        "width": 2.0
      },
      {
        "from": [
          "x0",
          "-sqrt(4.84-x0**2)"
        ],
        "to": [
          "x0",
          "-sqrt(4.84-x0**2)-a"
        ],
        "label": "−A",
        "labelAt": [
          "x0+0.14",
          "-sqrt(4.84-x0**2)-a/2"
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2.0
      }
    ],
    "texts": [
      {
        "at": [
          0,
          3.45
        ],
        "text": "f(x,y,−z) = −f(x,y,z)：上下两块正负抵消 → 积分 0",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          3.15
        ],
        "text": "若 f 对 z 为偶函数，两块相加得上半块的 2 倍",
        "anchor": "middle",
        "size": 11,
        "color": "#6b7473"
      },
      {
        "at": [
          -2.45,
          2.4
        ],
        "text": "Σ 关于 xOy 面对称",
        "anchor": "left",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-对面积的曲面积分计算",
    "title": "对面积的曲面积分计算",
    "xRange": [
      -0.5,
      2.7
    ],
    "yRange": [
      -0.9,
      3.8
    ],
    "domain": [
      -0.9,
      3.8
    ],
    "caption": "拖动 x0 与小块半宽 h：曲面小块 dS 投影到 xOy 面得 dxdy，斜片比投影放大了 √(1+z_x²+z_y²) 倍，即 dS = √(1+z_x²+z_y²)·dxdy。",
    "hint": "拖动 x0 改变切点位置，拖动 h 改变小块半宽；观察曲面小块、切线与它在 xOy 面上的投影。",
    "params": [
      {
        "key": "x0",
        "label": "x₀（切点）",
        "min": 0,
        "max": 2.2,
        "value": 1.2,
        "step": 0.05
      },
      {
        "key": "h",
        "label": "h（小块半宽）",
        "min": 0.1,
        "max": 0.5,
        "value": 0.3,
        "step": 0.02
      }
    ],
    "curves": [
      {
        "expr": "0.5*x**2",
        "label": "曲面 Σ：z=0.5x²",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "0.5*x0**2+x0*(x-x0)",
        "label": "x₀ 处切线（切平面截面）",
        "color": "#9a3f2d",
        "dash": true,
        "width": 1.8
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P（切点）",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "polygons": [
      {
        "points": [
          [
            "x0-h",
            "0.5*(x0-h)**2"
          ],
          [
            "x0+h",
            "0.5*(x0+h)**2"
          ],
          [
            "x0+h",
            "0.5*(x0-h)**2"
          ],
          [
            "x0-h",
            "0.5*(x0-h)**2"
          ]
        ],
        "label": "曲面小块 dS（斜片）",
        "labelAt": [
          "x0",
          "0.5*x0**2+0.28"
        ],
        "color": "#1e5c58",
        "fillOpacity": 0.2,
        "strokeOpacity": 0.8,
        "width": 1.5
      },
      {
        "points": [
          [
            "x0-h",
            "-0.8"
          ],
          [
            "x0+h",
            "-0.8"
          ],
          [
            "x0+h",
            "-0.55"
          ],
          [
            "x0-h",
            "-0.55"
          ]
        ],
        "label": "投影 dxdy",
        "labelAt": [
          "x0",
          "-0.72"
        ],
        "color": "#285586",
        "fillOpacity": 0.25,
        "strokeOpacity": 0.8,
        "width": 1.4
      }
    ],
    "segments": [
      {
        "from": [
          "x0-h",
          "0.5*(x0-h)**2"
        ],
        "to": [
          "x0-h",
          "-0.55"
        ],
        "arrow": false,
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          "x0+h",
          "0.5*(x0+h)**2"
        ],
        "to": [
          "x0+h",
          "-0.55"
        ],
        "arrow": false,
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      }
    ],
    "texts": [
      {
        "at": [
          1.35,
          3.55
        ],
        "text": "dS = √(1+z_x²+z_y²)·dxdy",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          1.35,
          3.22
        ],
        "text": "投影 = dS·cosγ，cosγ = 1/√(1+z_x²+z_y²)",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -0.4,
          2.75
        ],
        "text": "本截面 z_y = 0，z_x = x₀",
        "anchor": "left",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-对面积的曲面积分应用",
    "title": "对面积的曲面积分应用",
    "xRange": [
      -0.8,
      2.9
    ],
    "yRange": [
      -1.9,
      1.9
    ],
    "domain": [
      -1.9,
      1.9
    ],
    "caption": "拖动 θ 沿投影圆移动点：锥面 z=√(x²+y²) 与 z²=2x 的交线投影是 (x−1)²+y²=1，投影区域 D 是圆盘；锥面上 dS = √2·dxdy，面积为 √2·π。",
    "hint": "拖动 θ 改变交线上的点 P；观察交线投影圆、圆盘 D 与从圆心到 P 的半径。",
    "params": [
      {
        "key": "theta",
        "label": "θ（交线投影点）",
        "min": 0,
        "max": 6.2832,
        "value": 0.9,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "1+cos(t)",
        "yExpr": "sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "交线投影 (x−1)²+y²=1",
        "color": "#1e5c58",
        "samples": 240
      }
    ],
    "circles": [
      {
        "center": [
          1,
          0
        ],
        "r": 1,
        "label": "投影区域 D：圆盘",
        "labelAt": [
          1,
          -0.45
        ],
        "color": "#9a3f2d",
        "fill": true,
        "fillOpacity": 0.12,
        "dash": false,
        "width": 1.8
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "theta",
        "label": "P（交线上的点）",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          1,
          0
        ],
        "to": [
          "1+cos(theta)",
          "sin(theta)"
        ],
        "label": "r = 1",
        "labelAt": [
          "1+0.5*cos(theta)",
          "0.5*sin(theta)+0.12"
        ],
        "arrow": false,
        "dash": true,
        "color": "#285586",
        "width": 1.4
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          1,
          0
        ],
        "label": "1",
        "labelAt": [
          0.5,
          0.12
        ],
        "arrow": false,
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      }
    ],
    "texts": [
      {
        "at": [
          1.0,
          1.62
        ],
        "text": "联立 z²=x²+y² 与 z²=2x，消去 z 得 x²+y²=2x",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          1.0,
          -1.55
        ],
        "text": "即 (x−1)²+y²=1：交线投影是圆，D 是圆盘",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      },
      {
        "at": [
          1.0,
          -1.25
        ],
        "text": "锥面上 dS = √2·dxdy，面积 = √2·π",
        "anchor": "middle",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-对坐标的曲面积分概念",
    "title": "对坐标的曲面积分概念",
    "xRange": [
      -2.6,
      2.6
    ],
    "yRange": [
      -0.75,
      3.25
    ],
    "domain": [
      -0.75,
      3.25
    ],
    "caption": "拖动 x0 在曲面上移动小块、用 k 切换上侧或下侧：法向量 n_z>0 时 dxdy 取 +dxdy，n_z<0 时取 −dxdy，积分的符号由有向曲面的侧决定。",
    "hint": "拖动 x0 移动小块 ΔS；切换 k 看下侧、上侧时法向箭头与投影符号的变化。",
    "params": [
      {
        "key": "x0",
        "label": "x₀（小块位置）",
        "min": -2,
        "max": 2,
        "value": 0.8,
        "step": 0.05
      },
      {
        "key": "k",
        "label": "k（0 下侧 / 1 上侧）",
        "min": 0,
        "max": 1,
        "value": 1,
        "step": 1
      }
    ],
    "curves": [
      {
        "expr": "1.6-0.3*x**2",
        "label": "有向曲面 Σ：z=1.6−0.3x²",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "hlines": [
      {
        "y": 0,
        "label": "xOy 面（投影基准）",
        "color": "#6b7473"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P（小块 ΔS 处）",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "polygons": [
      {
        "points": [
          [
            "x0-0.25",
            "1.6-0.3*(x0-0.25)**2"
          ],
          [
            "x0+0.25",
            "1.6-0.3*(x0+0.25)**2"
          ],
          [
            "x0+0.25",
            "1.6-0.3*(x0+0.25)**2-0.45"
          ],
          [
            "x0-0.25",
            "1.6-0.3*(x0-0.25)**2-0.45"
          ]
        ],
        "label": "小块 ΔS（侧视）",
        "labelAt": [
          "x0",
          "1.6-0.3*x0**2+0.28"
        ],
        "color": "#1e5c58",
        "fillOpacity": 0.2,
        "strokeOpacity": 0.8,
        "width": 1.5
      },
      {
        "points": [
          [
            "x0-0.25",
            "-0.45"
          ],
          [
            "x0+0.25",
            "-0.45"
          ],
          [
            "x0+0.25",
            "-0.68"
          ],
          [
            "x0-0.25",
            "-0.68"
          ]
        ],
        "label": "投影 dxdy",
        "labelAt": [
          "x0",
          "-0.58"
        ],
        "color": "#285586",
        "fillOpacity": 0.25,
        "strokeOpacity": 0.8,
        "width": 1.4
      }
    ],
    "segments": [
      {
        "from": [
          "x0",
          "1.6-0.3*x0**2"
        ],
        "to": [
          "x0",
          "-0.45"
        ],
        "arrow": false,
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          "x0",
          "1.6-0.3*x0**2"
        ],
        "to": [
          "x0+(2*k-1)*0.6*x0/sqrt(1+0.36*x0**2)",
          "1.6-0.3*x0**2+(2*k-1)/sqrt(1+0.36*x0**2)"
        ],
        "label": "n",
        "labelAt": [
          "x0+(2*k-1)*0.3*x0/sqrt(1+0.36*x0**2)+0.15",
          "1.6-0.3*x0**2+(2*k-1)*0.5/sqrt(1+0.36*x0**2)"
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2.2
      }
    ],
    "texts": [
      {
        "at": [
          0,
          2.98
        ],
        "text": "上侧：n_z>0，dxdy 取 +dxdy；下侧：n_z<0，取 −dxdy",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          0.35
        ],
        "text": "∬_Σ f dxdy = ±∬_D f(x,y,z(x,y)) dxdy",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -2.45,
          -0.55
        ],
        "text": "xOy 投影区域",
        "anchor": "left",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-对坐标的曲面积分计算",
    "title": "对坐标的曲面积分计算",
    "xRange": [
      -1.8,
      2.4
    ],
    "yRange": [
      -1.0,
      3.0
    ],
    "domain": [
      -1.0,
      3.0
    ],
    "caption": "拖动 γ 改变小块 dS 的倾角：它在 xOy 面的投影面积是 cosγ·dS，同理 dydz = cosα·dS、dzdx = cosβ·dS，投影与符号都由法向量分量决定。",
    "hint": "拖动 γ 观察小块 dS 倾斜程度、法向量 n 以及它在 xOy 面上的投影长度变化。",
    "params": [
      {
        "key": "g",
        "label": "γ（法向与 z 轴夹角）",
        "min": 0,
        "max": 1.2,
        "value": 0.9,
        "step": 0.05
      }
    ],
    "hlines": [
      {
        "y": 0,
        "label": "xOy 面（投影）",
        "color": "#6b7473"
      }
    ],
    "segments": [
      {
        "from": [
          "0.4-cos(g)",
          "1.4-sin(g)"
        ],
        "to": [
          "0.4+cos(g)",
          "1.4+sin(g)"
        ],
        "label": "小块 dS（斜片）",
        "labelAt": [
          "0.4+0.45*cos(g)",
          "1.4+0.45*sin(g)+0.15"
        ],
        "arrow": false,
        "dash": false,
        "color": "#1e5c58",
        "width": 4.0
      },
      {
        "from": [
          "0.4",
          "1.4"
        ],
        "to": [
          "0.4-0.8*sin(g)",
          "1.4+0.8*cos(g)"
        ],
        "label": "n=(cosα,cosβ,cosγ)",
        "labelAt": [
          "0.4-0.55*sin(g)+0.1",
          "1.4+0.55*cos(g)+0.15"
        ],
        "arrow": true,
        "dash": false,
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          "0.4-cos(g)",
          "0"
        ],
        "to": [
          "0.4+cos(g)",
          "0"
        ],
        "label": "xOy 投影 = cosγ·dS",
        "labelAt": [
          "0.4",
          "-0.22"
        ],
        "arrow": false,
        "dash": false,
        "color": "#285586",
        "width": 3.0
      },
      {
        "from": [
          "0.4-cos(g)",
          "1.4-sin(g)"
        ],
        "to": [
          "0.4-cos(g)",
          "0"
        ],
        "arrow": false,
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          "0.4+cos(g)",
          "1.4+sin(g)"
        ],
        "to": [
          "0.4+cos(g)",
          "0"
        ],
        "arrow": false,
        "dash": true,
        "color": "#6b7473",
        "width": 1.2
      }
    ],
    "texts": [
      {
        "at": [
          1.1,
          2.78
        ],
        "text": "dydz = cosα·dS，dzdx = cosβ·dS，dxdy = cosγ·dS",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.3,
          -0.68
        ],
        "text": "投影面积 = |法向分量|·dS，符号看该分量正负",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -1.65,
          1.2
        ],
        "text": "本截面 n=(−sinγ, cosγ)",
        "anchor": "left",
        "size": 11,
        "color": "#6b7473"
      },
      {
        "at": [
          -1.65,
          2.45
        ],
        "text": "γ 越大，xOy 投影越短",
        "anchor": "left",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-对坐标的曲面积分应用",
    "title": "对坐标的曲面积分应用",
    "xRange": [
      -0.5,
      3.6
    ],
    "yRange": [
      -0.8,
      3.9
    ],
    "domain": [
      -0.8,
      3.9
    ],
    "caption": "拖动 θ 沿柱面第一卦限的侧面移动点、拖动 H 改变柱高：侧面法向 n=(x,y,0) 水平使 n_z=0，xOy 投影退化为四分之一圆弧（面积 0），故 ∬_Σ z dxdy = 0；投影到 yOz 面是矩形。",
    "hint": "拖动 θ 观察 P 点处水平法向 n 与 xOy 投影圆弧；拖动 H 看 yOz 投影矩形的高度。",
    "params": [
      {
        "key": "theta",
        "label": "θ（侧面取点）",
        "min": 0,
        "max": 1.5708,
        "value": 0.8,
        "step": 0.02
      },
      {
        "key": "H",
        "label": "H（柱高）",
        "min": 1.5,
        "max": 3.2,
        "value": 2.6,
        "step": 0.1
      }
    ],
    "paramCurves": [
      {
        "xExpr": "cos(t)",
        "yExpr": "sin(t)",
        "tRange": [
          0,
          1.5708
        ],
        "label": "xOy 投影：x²+y²=1 第一象限圆弧",
        "color": "#1e5c58",
        "samples": 160
      }
    ],
    "polygons": [
      {
        "points": [
          [
            2,
            0
          ],
          [
            3,
            0
          ],
          [
            3,
            "H"
          ],
          [
            2,
            "H"
          ]
        ],
        "label": "yOz 投影矩形 D_yz",
        "labelAt": [
          2.5,
          "H/2"
        ],
        "color": "#285586",
        "fillOpacity": 0.1,
        "strokeOpacity": 0.7,
        "dash": false,
        "width": 1.8
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "theta",
        "label": "P（侧面取点）",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "cos(theta)",
          "sin(theta)"
        ],
        "label": "1",
        "labelAt": [
          "0.5*cos(theta)+0.08",
          "0.5*sin(theta)+0.08"
        ],
        "arrow": false,
        "dash": true,
        "color": "#285586",
        "width": 1.2
      },
      {
        "from": [
          "cos(theta)",
          "sin(theta)"
        ],
        "to": [
          "1.55*cos(theta)",
          "1.55*sin(theta)"
        ],
        "label": "n=(x,y,0)，n_z=0",
        "labelAt": [
          "1.25*cos(theta)+0.12",
          "1.25*sin(theta)+0.18"
        ],
        "arrow": true,
        "dash": false,
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          "2+sin(theta)",
          0
        ],
        "to": [
          "2+sin(theta)",
          "H"
        ],
        "label": "y=sinθ",
        "labelAt": [
          "2+sin(theta)+0.06",
          0.35
        ],
        "arrow": false,
        "dash": true,
        "color": "#9a3f2d",
        "width": 1.2
      },
      {
        "from": [
          -0.35,
          0
        ],
        "to": [
          1.4,
          0
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.1
      },
      {
        "from": [
          0,
          -0.35
        ],
        "to": [
          0,
          1.4
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.1
      }
    ],
    "vlines": [
      {
        "x": 1.85,
        "color": "#6b7473"
      }
    ],
    "texts": [
      {
        "at": [
          0.75,
          3.6
        ],
        "text": "柱面 x²+y²=1 第一卦限：侧面法向水平",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          2.5,
          3.6
        ],
        "text": "yOz 投影：矩形 1×H",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.75,
          2.95
        ],
        "text": "n_z=0 ⟹ ∬_Σ z dxdy = 0",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.75,
          -0.6
        ],
        "text": "左：xOy 投影退化成圆弧（面积 0）",
        "anchor": "middle",
        "size": 11,
        "color": "#6b7473"
      },
      {
        "at": [
          2.5,
          -0.6
        ],
        "text": "右：yOz 投影矩形（横轴 y，纵轴 z）",
        "anchor": "middle",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-两类曲面积分的联系",
    "title": "两类曲面积分的联系",
    "xRange": [
      -1.6,
      1.7
    ],
    "yRange": [
      -1.45,
      2.2
    ],
    "domain": [
      -1.45,
      2.2
    ],
    "caption": "拖动 φ 沿单位上半球面移动小块：法向 n=(cosα,0,cosγ) 与 dS 的乘积分解为三个坐标面投影 dydz=cosα·dS、dzdx=cosβ·dS、dxdy=cosγ·dS；n 竖直向上时 dxdy=dS。",
    "hint": "拖动 φ 移动曲面小块：观察法向 n、斜片 dS 以及它在 xOy 面与 yOz 面上的投影长度如何随 φ 变化。",
    "params": [
      {
        "key": "phi",
        "label": "φ（法向与 z 轴夹角）",
        "min": 0.1,
        "max": 1.3,
        "value": 0.7,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "sin(t)",
        "yExpr": "cos(t)",
        "tRange": [
          -1.5708,
          1.5708
        ],
        "label": "上半球面截面 z=√(1−x²)",
        "color": "#1e5c58",
        "samples": 240
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "phi",
        "label": "P（法向 n）",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          "sin(phi)+0.38*cos(phi)",
          "cos(phi)-0.38*sin(phi)"
        ],
        "to": [
          "sin(phi)-0.38*cos(phi)",
          "cos(phi)+0.38*sin(phi)"
        ],
        "label": "dS（斜片）",
        "labelAt": [
          "1.12*sin(phi)",
          "1.12*cos(phi)"
        ],
        "arrow": false,
        "dash": false,
        "color": "#1e5c58",
        "width": 4.0
      },
      {
        "from": [
          "sin(phi)-0.38*cos(phi)",
          0
        ],
        "to": [
          "sin(phi)+0.38*cos(phi)",
          0
        ],
        "label": "xOy 投影 = cosγ·dS",
        "labelAt": [
          "0.85*cos(phi)",
          "-0.25"
        ],
        "arrow": false,
        "dash": false,
        "color": "#285586",
        "width": 3.0
      },
      {
        "from": [
          0,
          "cos(phi)-0.38*sin(phi)"
        ],
        "to": [
          0,
          "cos(phi)+0.38*sin(phi)"
        ],
        "label": "yOz 投影 = cosα·dS",
        "labelAt": [
          -0.55,
          "sin(phi)"
        ],
        "arrow": false,
        "dash": false,
        "color": "#b07d2b",
        "width": 3.0
      },
      {
        "from": [
          "sin(phi)",
          "cos(phi)"
        ],
        "to": [
          "1.45*sin(phi)",
          "1.45*cos(phi)"
        ],
        "label": "n",
        "labelAt": [
          "1.25*sin(phi)+0.06",
          "1.25*cos(phi)+0.06"
        ],
        "arrow": true,
        "dash": false,
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          "sin(phi)+0.38*cos(phi)",
          "cos(phi)-0.38*sin(phi)"
        ],
        "to": [
          "sin(phi)+0.38*cos(phi)",
          0
        ],
        "arrow": false,
        "dash": true,
        "color": "#6b7473",
        "width": 1.1
      },
      {
        "from": [
          "sin(phi)-0.38*cos(phi)",
          "cos(phi)+0.38*sin(phi)"
        ],
        "to": [
          "sin(phi)-0.38*cos(phi)",
          0
        ],
        "arrow": false,
        "dash": true,
        "color": "#6b7473",
        "width": 1.1
      },
      {
        "from": [
          "sin(phi)+0.38*cos(phi)",
          "cos(phi)-0.38*sin(phi)"
        ],
        "to": [
          0,
          "cos(phi)-0.38*sin(phi)"
        ],
        "arrow": false,
        "dash": true,
        "color": "#6b7473",
        "width": 1.1
      },
      {
        "from": [
          "sin(phi)-0.38*cos(phi)",
          "cos(phi)+0.38*sin(phi)"
        ],
        "to": [
          0,
          "cos(phi)+0.38*sin(phi)"
        ],
        "arrow": false,
        "dash": true,
        "color": "#6b7473",
        "width": 1.1
      },
      {
        "from": [
          -1.4,
          0
        ],
        "to": [
          1.6,
          0
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.1
      },
      {
        "from": [
          0,
          -1.2
        ],
        "to": [
          0,
          1.45
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.1
      }
    ],
    "texts": [
      {
        "at": [
          0.05,
          2.05
        ],
        "text": "dydz = cosα·dS，dzdx = cosβ·dS，dxdy = cosγ·dS",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.05,
          1.76
        ],
        "text": "本截面 cosβ=0：dzdx=0，只有 dydz 与 dxdy 两项",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -0.2,
          -1.25
        ],
        "text": "n 竖直向上（φ=0）时：dxdy=dS，dydz=dzdx=0",
        "anchor": "middle",
        "size": 11,
        "color": "#6b7473"
      },
      {
        "at": [
          1.55,
          0.18
        ],
        "text": "x",
        "anchor": "middle",
        "size": 11,
        "color": "#6b7473"
      },
      {
        "at": [
          0.12,
          1.52
        ],
        "text": "z",
        "anchor": "middle",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-高斯公式",
    "title": "高斯公式",
    "xRange": [
      -3,
      3
    ],
    "yRange": [
      -2.9,
      3.25
    ],
    "domain": [
      -2.9,
      3.25
    ],
    "caption": "拖动 t0 沿封闭曲面 Σ 的外壁移动法向箭头：内部相邻小墙面的通量一正一负互相抵消，只留下外墙的净通量，所以 ∬_Σ F·n dS = ∭_Ω (∂P/∂x+∂Q/∂y+∂R/∂z)dV。",
    "hint": "拖动 t0 绕外墙移动外法向 n；观察内部小体元 dV 的源密度与外墙净通量的对应。",
    "params": [
      {
        "key": "t0",
        "label": "t0（外墙取点）",
        "min": 0,
        "max": 6.2832,
        "value": 0.9,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "2*cos(t)",
        "yExpr": "2*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "封闭曲面 Σ（边界，外法向朝外）",
        "color": "#1e5c58",
        "samples": 240
      }
    ],
    "circles": [
      {
        "center": [
          0,
          0
        ],
        "r": 2,
        "label": "Ω（内部有源）",
        "labelAt": [
          -0.95,
          1.35
        ],
        "color": "#285586",
        "fill": true,
        "fillOpacity": 0.08,
        "dash": false,
        "width": 1.5
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P（外壁，法向朝外）",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "polygons": [
      {
        "points": [
          [
            -0.3,
            -0.3
          ],
          [
            0.3,
            -0.3
          ],
          [
            0.3,
            0.3
          ],
          [
            -0.3,
            0.3
          ]
        ],
        "label": "dV",
        "labelAt": [
          0,
          0
        ],
        "color": "#b07d2b",
        "fillOpacity": 0.3,
        "strokeOpacity": 0.9,
        "width": 1.6
      }
    ],
    "segments": [
      {
        "from": [
          "2*cos(t0)",
          "2*sin(t0)"
        ],
        "to": [
          "2.45*cos(t0)",
          "2.45*sin(t0)"
        ],
        "label": "外法向 n",
        "labelAt": [
          "2.55*cos(t0)",
          "2.55*sin(t0)"
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          0.4,
          0
        ],
        "to": [
          0.85,
          0
        ],
        "arrow": true,
        "color": "#6b7473",
        "width": 1.6
      },
      {
        "from": [
          -0.4,
          0
        ],
        "to": [
          -0.85,
          0
        ],
        "arrow": true,
        "color": "#6b7473",
        "width": 1.6
      },
      {
        "from": [
          0,
          0.4
        ],
        "to": [
          0,
          0.85
        ],
        "arrow": true,
        "color": "#6b7473",
        "width": 1.6
      },
      {
        "from": [
          0,
          -0.4
        ],
        "to": [
          0,
          -0.85
        ],
        "arrow": true,
        "color": "#6b7473",
        "width": 1.6
      }
    ],
    "texts": [
      {
        "at": [
          0,
          2.98
        ],
        "text": "∬_Σ F·n dS = ∭_Ω (∂P/∂x+∂Q/∂y+∂R/∂z)dV",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          -2.5
        ],
        "text": "内部相邻小墙面上一正一负，通量互相抵消",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          -2.18
        ],
        "text": "只剩最外层墙 Σ 的净通量 = 所有 dV 的源之和",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          -1.35
        ],
        "text": "每个 dV 有源密度 div F，小箭头表示源向外流",
        "anchor": "middle",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-高斯公式的应用",
    "title": "高斯公式的应用",
    "xRange": [
      -2.1,
      2.1
    ],
    "yRange": [
      -1.0,
      4.2
    ],
    "domain": [
      -1.0,
      4.2
    ],
    "caption": "拖动 y0 在上下底取点：柱体外表面分上底（法向↑）、下底（法向↓）和侧面（法向水平）；div F = y − z 中 y 项对 θ 积分为 0，只剩 −z，通量 ∭(−z)dV = −9π/2。",
    "hint": "拖动 y0 在上底与下底之间移动取点；观察三部分外法向的朝向，理解为何只剩 −z 的贡献。",
    "params": [
      {
        "key": "y0",
        "label": "y₀（上、下底取点）",
        "min": -0.85,
        "max": 0.85,
        "value": 0.4,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "t",
        "yExpr": "3",
        "tRange": [
          -1,
          1
        ],
        "label": "上底 z=3（法向↑）",
        "color": "#1e5c58",
        "samples": 40
      },
      {
        "xExpr": "t",
        "yExpr": "0",
        "tRange": [
          -1,
          1
        ],
        "label": "下底 z=0（法向↓）",
        "color": "#1e5c58",
        "samples": 40
      },
      {
        "xExpr": "-1",
        "yExpr": "t",
        "tRange": [
          0,
          3
        ],
        "label": "侧面（法向水平）",
        "color": "#285586",
        "samples": 40
      },
      {
        "xExpr": "1",
        "yExpr": "t",
        "tRange": [
          0,
          3
        ],
        "label": "",
        "color": "#285586",
        "samples": 40
      }
    ],
    "polygons": [
      {
        "points": [
          [
            -1,
            0
          ],
          [
            1,
            0
          ],
          [
            1,
            3
          ],
          [
            -1,
            3
          ]
        ],
        "label": "柱体 Ω（截面）",
        "labelAt": [
          0,
          1.5
        ],
        "color": "#6b7473",
        "fillOpacity": 0.06,
        "strokeOpacity": 0.3,
        "dash": false,
        "width": 1.2
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "y0",
        "label": "P（上底取点）",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          "y0",
          3
        ],
        "to": [
          "y0",
          3.55
        ],
        "label": "n↑",
        "labelAt": [
          "y0+0.12",
          3.35
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          "y0",
          0
        ],
        "to": [
          "y0",
          -0.55
        ],
        "label": "n↓",
        "labelAt": [
          "y0+0.12",
          -0.35
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          -1,
          1.5
        ],
        "to": [
          -1.55,
          1.5
        ],
        "label": "n 水平",
        "labelAt": [
          -1.3,
          1.8
        ],
        "arrow": true,
        "color": "#b07d2b",
        "width": 2.2
      },
      {
        "from": [
          1,
          1.5
        ],
        "to": [
          1.55,
          1.5
        ],
        "label": "n 水平",
        "labelAt": [
          1.3,
          1.8
        ],
        "arrow": true,
        "color": "#b07d2b",
        "width": 2.2
      },
      {
        "from": [
          "y0",
          0
        ],
        "to": [
          "y0",
          3
        ],
        "arrow": false,
        "dash": true,
        "color": "#9a3f2d",
        "width": 1.1
      }
    ],
    "texts": [
      {
        "at": [
          0,
          3.95
        ],
        "text": "div F = y − z：y = r sinθ 的 θ 积分为 0",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          -0.8
        ],
        "text": "只剩 −z：∭_Ω(−z)dV = −9π/2",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          2.25
        ],
        "text": "上底↑、下底↓、侧面水平：三块合起来是封闭边界",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          0.55
        ],
        "text": "横轴 y，纵轴 z（柱体截面示意）",
        "anchor": "middle",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-斯托克斯公式",
    "title": "斯托克斯公式",
    "xRange": [
      -1.4,
      2.2
    ],
    "yRange": [
      -1.0,
      2.4
    ],
    "domain": [
      -1.0,
      2.4
    ],
    "caption": "拖动 s0 沿边界 Γ 移动、拖动 c 改变截距：Γ 是平面 x+y+z=c 在第一卦限的三角形边界，Σ 为张在 Γ 上的三角形膜，右手四指顺 Γ 时拇指指向 n=(1,1,1)/√3，∮_Γ F·dr = ∬_Σ (rot F)·n dS。",
    "hint": "拖动 s0 沿三角形边界 Γ 移动 P；拖动 c 改变三角形大小，观察边界方向、法向 n 与投影 D 的关系。",
    "params": [
      {
        "key": "c",
        "label": "c（平面 x+y+z=c 的截距）",
        "min": 0.6,
        "max": 1.5,
        "value": 1.0,
        "step": 0.05
      },
      {
        "key": "s0",
        "label": "s（Γ 上取点）",
        "min": 0,
        "max": 1,
        "value": 0.4,
        "step": 0.02
      }
    ],
    "paramCurves": [
      {
        "xExpr": "c*(1.55*t-0.55)",
        "yExpr": "c*(0.35*t-0.35)",
        "tRange": [
          0,
          1
        ],
        "label": "Γ：A→B",
        "color": "#1e5c58",
        "samples": 120
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "s0",
        "label": "P（沿 Γ 方向）",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "polygons": [
      {
        "points": [
          [
            "-0.55*c",
            "-0.35*c"
          ],
          [
            "c",
            0
          ],
          [
            0,
            "c"
          ]
        ],
        "label": "Σ：三角形膜（上侧）",
        "labelAt": [
          "0.18*c",
          "0.22*c"
        ],
        "color": "#1e5c58",
        "fillOpacity": 0.14,
        "strokeOpacity": 0.5,
        "dash": false,
        "width": 1.4
      },
      {
        "points": [
          [
            0,
            0
          ],
          [
            "-0.55*c",
            "-0.35*c"
          ],
          [
            "c",
            0
          ]
        ],
        "label": "xOy 投影 D",
        "labelAt": [
          "0.12*c",
          "-0.42*c"
        ],
        "color": "#9a3f2d",
        "fillOpacity": 0.1,
        "strokeOpacity": 0.7,
        "dash": true,
        "width": 1.3
      }
    ],
    "segments": [
      {
        "from": [
          "c",
          0
        ],
        "to": [
          0,
          "c"
        ],
        "label": "B→C",
        "labelAt": [
          "0.62*c",
          "0.55*c"
        ],
        "arrow": true,
        "dash": false,
        "color": "#1e5c58",
        "width": 2.4
      },
      {
        "from": [
          0,
          "c"
        ],
        "to": [
          "-0.55*c",
          "-0.35*c"
        ],
        "label": "C→A",
        "labelAt": [
          "-0.42*c",
          0
        ],
        "arrow": true,
        "dash": false,
        "color": "#1e5c58",
        "width": 2.4
      },
      {
        "from": [
          "0.15*c",
          "0.2167*c"
        ],
        "to": [
          "0.15*c+0.31",
          "0.2167*c+0.45"
        ],
        "label": "n=(1,1,1)/√3",
        "labelAt": [
          "0.15*c+0.25",
          "0.2167*c+0.58"
        ],
        "arrow": true,
        "dash": false,
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          -1.0,
          -0.64
        ],
        "label": "x",
        "labelAt": [
          -1.1,
          -0.72
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          1.75,
          0
        ],
        "label": "y",
        "labelAt": [
          1.9,
          0.05
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          0,
          1.9
        ],
        "label": "z",
        "labelAt": [
          0.16,
          1.98
        ],
        "arrow": true,
        "dash": false,
        "color": "#6b7473",
        "width": 1.2
      }
    ],
    "texts": [
      {
        "at": [
          0.55,
          2.25
        ],
        "text": "右手四指顺 Γ，拇指指向法向 n ⇒ 取上侧",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.55,
          1.95
        ],
        "text": "∮_Γ F·dr = ∬_Σ (rot F)·n dS",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0.55,
          1.65
        ],
        "text": "例：F=(z,x,y) 时 rot F=(1,1,1)，∮ = 3c²/2",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -1.25,
          -0.82
        ],
        "text": "xOy 投影 D 在下方",
        "anchor": "left",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-斯托克斯公式的应用",
    "title": "斯托克斯公式的应用",
    "xRange": [
      -3.2,
      3.2
    ],
    "yRange": [
      -3.2,
      3.2
    ],
    "domain": [
      -3.2,
      3.2
    ],
    "caption": "拖动 t0 沿大圆 Γ 逆时针移动 P、拖动 a 改变半径：球面 x²+y²+z²=a² 与平面 x+y+z=0 的交线是半径 a 的大圆，取 n=(1,1,1)/√3 时 rot F=(−1,−1,−1) 与 n 反向、点积为 −√3，故 ∮_Γ F·dr = −√3·πa²。",
    "hint": "拖动 t0 沿大圆逆时针移动 P、拖动 a 改变半径；观察 n 与 rot F 的相反方向及 dr 的切向。",
    "params": [
      {
        "key": "a",
        "label": "a（大圆半径）",
        "min": 1,
        "max": 2.5,
        "value": 2,
        "step": 0.05
      },
      {
        "key": "t0",
        "label": "t0（Γ 上取点）",
        "min": 0,
        "max": 6.2832,
        "value": 2.4,
        "step": 0.05
      }
    ],
    "circles": [
      {
        "center": [
          0,
          0
        ],
        "r": "a",
        "label": "大圆盘 Σ",
        "labelAt": [
          0,
          -0.62
        ],
        "color": "#285586",
        "fill": true,
        "fillOpacity": 0.1,
        "dash": false,
        "width": 1.4
      }
    ],
    "paramCurves": [
      {
        "xExpr": "a*cos(t)",
        "yExpr": "a*sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "Γ：大圆（半径 a，逆时针）",
        "color": "#1e5c58",
        "samples": 240
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "t0",
        "label": "P（逆时针方向）",
        "draggable": true,
        "color": "#9a3f2d"
      },
      {
        "x": 0,
        "y": 0,
        "label": "O（球心）",
        "draggable": false,
        "color": "#6b7473"
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "a*cos(t0)",
          "a*sin(t0)"
        ],
        "label": "a",
        "labelAt": [
          "0.5*a*cos(t0)+0.12",
          "0.5*a*sin(t0)"
        ],
        "arrow": false,
        "dash": true,
        "color": "#285586",
        "width": 1.3
      },
      {
        "from": [
          "a*cos(t0)",
          "a*sin(t0)"
        ],
        "to": [
          "a*cos(t0)-0.4*sin(t0)",
          "a*sin(t0)+0.4*cos(t0)"
        ],
        "label": "dr",
        "labelAt": [
          "a*cos(t0)-0.2*sin(t0)-0.15",
          "a*sin(t0)+0.2*cos(t0)+0.15"
        ],
        "arrow": true,
        "dash": false,
        "color": "#1e5c58",
        "width": 2.0
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          0.55,
          0.55
        ],
        "label": "n=(1,1,1)/√3",
        "labelAt": [
          0.8,
          0.4
        ],
        "arrow": true,
        "dash": false,
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "from": [
          0,
          0
        ],
        "to": [
          -0.85,
          -0.85
        ],
        "label": "rot F=(−1,−1,−1)",
        "labelAt": [
          -1.15,
          -1.02
        ],
        "arrow": true,
        "dash": false,
        "color": "#b07d2b",
        "width": 2.2
      }
    ],
    "texts": [
      {
        "at": [
          0,
          2.98
        ],
        "text": "球面 x²+y²+z²=a² 与平面 x+y+z=0 的交线：大圆 Γ",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          -2.65
        ],
        "text": "n=(1,1,1)/√3 与 rot F=(−1,−1,−1) 反向：rot F·n = −√3",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          0,
          -2.98
        ],
        "text": "由斯托克斯公式 ∮_Γ y dx + z dy + x dz = −√3·πa²",
        "anchor": "middle",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-常数项级数概念",
    "xRange": [
      0,
      8.6
    ],
    "yRange": [
      -0.05,
      1.15
    ],
    "caption": "部分和 S₁=1/2, S₂=3/4, S₃=7/8,… 依次向右靠近 1 却永远到不了 1，所以 ∑1/2ⁿ 收敛于 1。图中把部分和随项数 n 的变化画出：曲线 S=1−2⁻ˣ 与水平线 y=1 越来越近。拖动滑条 n 或 P 点观察。",
    "params": [
      {
        "key": "n0",
        "label": "n（项数）",
        "min": 1,
        "max": 8,
        "value": 4,
        "step": 1
      }
    ],
    "curves": [
      {
        "expr": "1 - 0.5**x",
        "label": "部分和 Sₙ = 1 − 1/2ⁿ",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "0.5**x",
        "label": "通项 uₙ = 1/2ⁿ",
        "color": "#285586",
        "dash": true,
        "width": 1.6
      }
    ],
    "hlines": [
      {
        "y": 1,
        "label": "y = 1（极限，取不到）",
        "color": "#9a3f2d"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "n0",
        "label": "Sₙ",
        "draggable": true,
        "color": "#9a3f2d"
      },
      {
        "curve": 0,
        "x": 1,
        "label": "S₁",
        "draggable": false
      },
      {
        "curve": 0,
        "x": 2,
        "label": "S₂",
        "draggable": false
      },
      {
        "curve": 0,
        "x": 3,
        "label": "S₃",
        "draggable": false
      }
    ],
    "texts": [
      {
        "at": [
          4.6,
          0.32
        ],
        "text": "S₁, S₂, S₃,… 依次靠近 1，却到不了 1",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-常数项级数性质",
    "xRange": [
      1,
      12.5
    ],
    "yRange": [
      -0.08,
      1.2
    ],
    "caption": "把级数各项看成数轴上的步长：1/n→0 步子越来越小，但调和级数仍发散。横轴 n 上曲线 y=1/x 下方的面积 ∫₁ᵇ dx/x=ln b 随 b 无限增大，而部分和 Hₙ 比它更大，所以 uₙ→0 只是收敛的必要条件。拖动 b 或 P。",
    "params": [
      {
        "key": "b",
        "label": "上限 b",
        "min": 1.5,
        "max": 12,
        "value": 6,
        "step": 0.1
      }
    ],
    "curves": [
      {
        "expr": "1/x",
        "label": "y = 1/x（通项 1/n 的连续曲线）",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "areas": [
      {
        "upper": "1/x",
        "lower": "0",
        "from": 1,
        "to": "b",
        "label": "∫₁ᵇ dx/x = ln b",
        "color": "#9a3f2d"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "b",
        "label": "u_b = 1/b",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "texts": [
      {
        "at": [
          7.4,
          0.62
        ],
        "text": "1/n → 0：步子越来越小",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      },
      {
        "at": [
          7.4,
          0.42
        ],
        "text": "但面积 ln b → ∞：调和级数发散",
        "anchor": "middle",
        "size": 11,
        "color": "#9a3f2d"
      }
    ]
  },
  {
    "id": "2026-12-17-用定义判定级数敛散性",
    "xRange": [
      0.8,
      8.8
    ],
    "yRange": [
      -0.05,
      0.66
    ],
    "caption": "Sₙ=½(1−1/(2n+1))：前 n 个部分和一步步上升，始终在水平线 y=½ 下方并逼近它。拖动 n 或 P 观察 Sₙ→½；裂项后中间项逐对抵消，只剩开头与尾巴。",
    "params": [
      {
        "key": "n",
        "label": "n（项数）",
        "min": 1,
        "max": 8,
        "value": 3,
        "step": 1
      }
    ],
    "curves": [
      {
        "expr": "0.5*(1 - 1/(2*x+1))",
        "label": "Sₙ = ½(1 − 1/(2n+1))",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "1/((2*x-1)*(2*x+1))",
        "label": "uₙ = 1/((2n−1)(2n+1))",
        "color": "#285586",
        "dash": true,
        "width": 1.6
      }
    ],
    "hlines": [
      {
        "y": 0.5,
        "label": "y = 1/2（渐近线）",
        "color": "#9a3f2d"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "n",
        "label": "Sₙ",
        "draggable": true,
        "color": "#9a3f2d"
      },
      {
        "curve": 0,
        "x": 1,
        "label": "S₁",
        "draggable": false
      },
      {
        "curve": 0,
        "x": 2,
        "label": "S₂",
        "draggable": false
      },
      {
        "curve": 0,
        "x": 4,
        "label": "S₄",
        "draggable": false
      }
    ],
    "texts": [
      {
        "at": [
          4.7,
          0.59
        ],
        "text": "裂项后中间项成对抵消，只剩首项与尾巴",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-正项级数及其审敛法",
    "xRange": [
      0,
      10
    ],
    "yRange": [
      0,
      5.4
    ],
    "caption": "正项级数部分和 Sₙ 单调上升：若被某条“天花板”压住（有界）就收敛，否则涨向无穷；比较审敛法就是与已知收敛/发散的级数比高低。图中公比 r<1 时柱高 rⁿ 按比例变矮，Sₙ 趋于 1/(1−r)。拖动 r、n 观察。",
    "params": [
      {
        "key": "r",
        "label": "公比 r",
        "min": 0.2,
        "max": 0.8,
        "value": 0.6,
        "step": 0.05
      },
      {
        "key": "N",
        "label": "项数 n",
        "min": 1,
        "max": 10,
        "value": 4,
        "step": 1
      }
    ],
    "curves": [
      {
        "expr": "(1 - r**(x+1))/(1 - r)",
        "label": "Sₙ = 1 + r + … + rⁿ",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "1/(1-r)",
        "label": "天花板 1/(1−r)",
        "color": "#9a3f2d",
        "dash": true,
        "width": 1.6
      },
      {
        "expr": "r**x",
        "label": "柱高 uₙ = rⁿ",
        "color": "#285586",
        "dash": true,
        "width": 1.4
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "N",
        "label": "Sₙ",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "texts": [
      {
        "at": [
          3.1,
          4.95
        ],
        "text": "有天花板（有界）→ 收敛；否则 → 发散",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-交错级数",
    "xRange": [
      0.8,
      8.6
    ],
    "yRange": [
      0.24,
      1.12
    ],
    "caption": "交错级数部分和 S₁=1, S₂=0.5, S₃=0.75,… 左右来回跳、跳幅越来越短，形成套在一起的区间并缩到和 S=2/3；误差不超过下一次跳幅 |uₙ₊₁|。拖动 n 或 P 观察。",
    "params": [
      {
        "key": "n",
        "label": "n（项数）",
        "min": 1,
        "max": 8,
        "value": 3,
        "step": 1
      }
    ],
    "curves": [
      {
        "expr": "(2/3)*(1 - 0.5**x*cos(pi*x))",
        "label": "Sₙ（连点成线）",
        "color": "#1e5c58",
        "width": 2.4
      },
      {
        "expr": "2/3 + (2/3)*0.5**x",
        "label": "上包络",
        "color": "#6b7473",
        "dash": true,
        "width": 1.3
      },
      {
        "expr": "2/3 - (2/3)*0.5**x",
        "label": "下包络",
        "color": "#6b7473",
        "dash": true,
        "width": 1.3
      }
    ],
    "hlines": [
      {
        "y": 0.666667,
        "label": "和 S = 2/3",
        "color": "#9a3f2d"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "n",
        "label": "Sₙ",
        "draggable": true,
        "color": "#9a3f2d"
      },
      {
        "curve": 0,
        "x": 1,
        "label": "S₁",
        "draggable": false
      },
      {
        "curve": 0,
        "x": 2,
        "label": "S₂",
        "draggable": false
      },
      {
        "curve": 0,
        "x": 4,
        "label": "S₄",
        "draggable": false
      },
      {
        "curve": 0,
        "x": 5,
        "label": "S₅",
        "draggable": false
      }
    ],
    "texts": [
      {
        "at": [
          5.5,
          0.84
        ],
        "text": "误差 ≤ 下一次跳动的长度 |uₙ₊₁|",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      },
      {
        "at": [
          5.0,
          0.34
        ],
        "text": "Sₙ 在 S 两侧来回跳，跳幅越来越短",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-绝对收敛与条件收敛",
    "xRange": [
      0.5,
      18.6
    ],
    "yRange": [
      -0.08,
      1.55
    ],
    "caption": "∑(−1)ⁿ⁻¹/√n 的带符号项交替抵消，部分和 Sₙ 在 S≈0.605 两侧来回摆动并趋近它；但把每一项翻到 x 轴上方后，绝对值 1/√n 的面积和（阴影 ∫₁ᵇ|u|dx）随 b 无限增大。所以它条件收敛而非绝对收敛。拖动 b 或 P 观察。",
    "params": [
      {
        "key": "b",
        "label": "上限 b",
        "min": 2,
        "max": 16,
        "value": 8,
        "step": 0.1
      }
    ],
    "curves": [
      {
        "expr": "1/sqrt(x)",
        "label": "|uₙ| = 1/√n（翻到 x 轴上方）",
        "color": "#285586",
        "width": 2.4,
        "dash": true
      }
    ],
    "areas": [
      {
        "upper": "1/sqrt(x)",
        "lower": "0",
        "from": 1,
        "to": "b",
        "label": "绝对值面积 → ∞",
        "color": "#9a3f2d"
      }
    ],
    "hlines": [
      {
        "y": 0.604899,
        "label": "部分和极限 S ≈ 0.605",
        "color": "#9a3f2d"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "b",
        "label": "|u_b|",
        "draggable": true,
        "color": "#9a3f2d"
      },
      {
        "x": 1,
        "y": 1.0,
        "draggable": false,
        "color": "#b07d2b"
      },
      {
        "x": 2,
        "y": 0.2929,
        "draggable": false,
        "color": "#b07d2b"
      },
      {
        "x": 3,
        "y": 0.8702,
        "draggable": false,
        "color": "#b07d2b"
      },
      {
        "x": 4,
        "y": 0.3702,
        "draggable": false,
        "color": "#b07d2b"
      },
      {
        "x": 5,
        "y": 0.8175,
        "draggable": false,
        "color": "#b07d2b"
      },
      {
        "x": 6,
        "y": 0.4092,
        "draggable": false,
        "color": "#b07d2b"
      },
      {
        "x": 7,
        "y": 0.7872,
        "draggable": false,
        "color": "#b07d2b"
      },
      {
        "x": 8,
        "y": 0.4336,
        "draggable": false,
        "color": "#b07d2b"
      },
      {
        "x": 9,
        "y": 0.767,
        "draggable": false,
        "color": "#b07d2b"
      },
      {
        "x": 10,
        "y": 0.4507,
        "draggable": false,
        "color": "#b07d2b"
      },
      {
        "x": 11,
        "y": 0.7522,
        "draggable": false,
        "color": "#b07d2b"
      },
      {
        "x": 12,
        "y": 0.4636,
        "draggable": false,
        "color": "#b07d2b"
      },
      {
        "x": 13,
        "y": 0.7409,
        "draggable": false,
        "color": "#b07d2b"
      },
      {
        "x": 14,
        "y": 0.4737,
        "draggable": false,
        "color": "#b07d2b"
      },
      {
        "x": 15,
        "y": 0.7318,
        "draggable": false,
        "color": "#b07d2b"
      },
      {
        "x": 16,
        "y": 0.4818,
        "draggable": false,
        "color": "#b07d2b"
      }
    ],
    "segments": [
      {
        "from": [
          1,
          1.0
        ],
        "to": [
          2,
          0.2929
        ],
        "color": "#b07d2b",
        "width": 1.5,
        "arrow": false
      },
      {
        "from": [
          2,
          0.2929
        ],
        "to": [
          3,
          0.8702
        ],
        "color": "#b07d2b",
        "width": 1.5,
        "arrow": false
      },
      {
        "from": [
          3,
          0.8702
        ],
        "to": [
          4,
          0.3702
        ],
        "color": "#b07d2b",
        "width": 1.5,
        "arrow": false
      },
      {
        "from": [
          4,
          0.3702
        ],
        "to": [
          5,
          0.8175
        ],
        "color": "#b07d2b",
        "width": 1.5,
        "arrow": false
      },
      {
        "from": [
          5,
          0.8175
        ],
        "to": [
          6,
          0.4092
        ],
        "color": "#b07d2b",
        "width": 1.5,
        "arrow": false
      },
      {
        "from": [
          6,
          0.4092
        ],
        "to": [
          7,
          0.7872
        ],
        "color": "#b07d2b",
        "width": 1.5,
        "arrow": false
      },
      {
        "from": [
          7,
          0.7872
        ],
        "to": [
          8,
          0.4336
        ],
        "color": "#b07d2b",
        "width": 1.5,
        "arrow": false
      },
      {
        "from": [
          8,
          0.4336
        ],
        "to": [
          9,
          0.767
        ],
        "color": "#b07d2b",
        "width": 1.5,
        "arrow": false
      },
      {
        "from": [
          9,
          0.767
        ],
        "to": [
          10,
          0.4507
        ],
        "color": "#b07d2b",
        "width": 1.5,
        "arrow": false
      },
      {
        "from": [
          10,
          0.4507
        ],
        "to": [
          11,
          0.7522
        ],
        "color": "#b07d2b",
        "width": 1.5,
        "arrow": false
      },
      {
        "from": [
          11,
          0.7522
        ],
        "to": [
          12,
          0.4636
        ],
        "color": "#b07d2b",
        "width": 1.5,
        "arrow": false
      },
      {
        "from": [
          12,
          0.4636
        ],
        "to": [
          13,
          0.7409
        ],
        "color": "#b07d2b",
        "width": 1.5,
        "arrow": false
      },
      {
        "from": [
          13,
          0.7409
        ],
        "to": [
          14,
          0.4737
        ],
        "color": "#b07d2b",
        "width": 1.5,
        "arrow": false
      },
      {
        "from": [
          14,
          0.4737
        ],
        "to": [
          15,
          0.7318
        ],
        "color": "#b07d2b",
        "width": 1.5,
        "arrow": false
      },
      {
        "from": [
          15,
          0.7318
        ],
        "to": [
          16,
          0.4818
        ],
        "color": "#b07d2b",
        "width": 1.5,
        "arrow": false
      }
    ],
    "texts": [
      {
        "at": [
          11.5,
          1.38
        ],
        "text": "折线：部分和 Sₙ 左右摆动并收敛",
        "anchor": "middle",
        "size": 11,
        "color": "#b07d2b"
      }
    ]
  },
  {
    "id": "2026-12-17-函数项级数",
    "xRange": [
      -1.5,
      1.5
    ],
    "yRange": [
      -8,
      10
    ],
    "caption": "函数项级数 ∑xⁿ 的部分和 Sₙ(x)=1+x+…+xⁿ 是一族多项式曲线：在 |x|<1 内随 n 增大逐条贴近和函数 S(x)=1/(1−x)；|x|≥1 时越跑越远（x=1 处 Sₙ(1)=n+1→∞，x=−1 处摆动）。拖动 n 或 P 观察。",
    "params": [
      {
        "key": "n",
        "label": "项数 n",
        "min": 1,
        "max": 10,
        "value": 4,
        "step": 1
      }
    ],
    "curves": [
      {
        "expr": "(1 - x**(n+1))/(1 - x)",
        "label": "Sₙ(x) = 1 + x + … + xⁿ",
        "color": "#1e5c58",
        "width": 2.4
      }
    ],
    "paramCurves": [
      {
        "xExpr": "t",
        "yExpr": "1/(1-t)",
        "tRange": [
          -0.9,
          0.9
        ],
        "label": "S(x) = 1/(1−x)，|x|<1",
        "color": "#9a3f2d",
        "samples": 300
      }
    ],
    "vlines": [
      {
        "x": 1,
        "label": "x = 1（发散）",
        "color": "#9a3f2d"
      },
      {
        "x": -1,
        "label": "x = −1（摆动）",
        "color": "#6b7473"
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 0.4,
        "label": "P",
        "draggable": true
      },
      {
        "x": 0,
        "y": 1,
        "label": "S(0)=1",
        "draggable": false
      }
    ],
    "texts": [
      {
        "at": [
          0,
          -4.6
        ],
        "text": "|x|<1 内：Sₙ(x) 逐点贴近 S(x)",
        "anchor": "middle",
        "size": 11,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-幂级数及其敛散性",
    "xRange": [
      -2.8,
      2.8
    ],
    "yRange": [
      -0.85,
      0.85
    ],
    "caption": "幂级数的收敛性关于原点对称：|x|<R 绝对收敛（实线段），|x|>R 发散（虚线），端点 ±R 是两个未定的开关，需各自单独测试。以 ∑(−1)ⁿ⁻¹xⁿ/n 为例 R=1：x=1 收敛、x=−1 发散，收敛域 (−1,1]。拖动 R 改变收敛半径。",
    "params": [
      {
        "key": "R",
        "label": "收敛半径 R",
        "min": 0.5,
        "max": 1.5,
        "value": 1,
        "step": 0.05
      }
    ],
    "segments": [
      {
        "from": [
          -2.6,
          0
        ],
        "to": [
          2.6,
          0
        ],
        "color": "#6b7473",
        "width": 2,
        "arrow": false
      },
      {
        "from": [
          "-R",
          0
        ],
        "to": [
          "R",
          0
        ],
        "color": "#1e5c58",
        "width": 9,
        "arrow": false,
        "label": "|x|<R：绝对收敛",
        "labelAt": [
          0,
          0.26
        ]
      },
      {
        "from": [
          -2.6,
          0
        ],
        "to": [
          "-R",
          0
        ],
        "color": "#9a3f2d",
        "width": 2.5,
        "dash": true,
        "arrow": false,
        "label": "发散",
        "labelAt": [
          "(-2.6-R)/2",
          0.26
        ]
      },
      {
        "from": [
          "R",
          0
        ],
        "to": [
          2.6,
          0
        ],
        "color": "#9a3f2d",
        "width": 2.5,
        "dash": true,
        "arrow": false,
        "label": "发散",
        "labelAt": [
          "(2.6+R)/2",
          0.26
        ]
      }
    ],
    "circles": [
      {
        "center": [
          "R",
          0
        ],
        "r": "0.09",
        "label": "R",
        "labelAt": [
          "R",
          -0.34
        ],
        "color": "#285586",
        "fill": false,
        "width": 1.8
      },
      {
        "center": [
          "-R",
          0
        ],
        "r": "0.09",
        "label": "-R",
        "labelAt": [
          "-R",
          -0.34
        ],
        "color": "#285586",
        "fill": false,
        "width": 1.8
      }
    ],
    "texts": [
      {
        "at": [
          0,
          -0.66
        ],
        "text": "端点 ±R：各自单独判定（开 / 闭 / 半开半闭）",
        "anchor": "middle",
        "size": 11,
        "color": "#6b7473"
      }
    ]
  },
  {
    "id": "2026-12-17-幂级数的运算",
    "xRange": [
      -1.1,
      1.15
    ],
    "yRange": [
      -2,
      22
    ],
    "caption": "逐项求导把 ∑xⁿ=1/(1−x) 变成 ∑n xⁿ⁻¹=1/(1−x)²，收敛半径 R=1 不变；两条曲线都只在 |x|<1 内由级数表示，x→1⁻ 时 1/(1−x)² 比 1/(1−x) 更快趋于 +∞。拖动 x 或 P 观察（x=1/2 时 S=4）。",
    "params": [
      {
        "key": "x0",
        "label": "取值点 x",
        "min": -0.8,
        "max": 0.75,
        "value": 0.5,
        "step": 0.05
      }
    ],
    "curves": [
      {
        "expr": "1/(1-x)**2",
        "label": "S(x) = ∑n xⁿ⁻¹ = 1/(1−x)²",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "1/(1-x)",
        "label": "∑xⁿ = 1/(1−x)",
        "color": "#285586",
        "dash": true,
        "width": 1.8
      }
    ],
    "vlines": [
      {
        "x": 1,
        "label": "x = 1（端点发散）",
        "color": "#9a3f2d"
      },
      {
        "x": -1,
        "label": "x = −1（收敛区间边界）",
        "color": "#6b7473"
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "P",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "texts": [
      {
        "at": [
          -0.98,
          15.8
        ],
        "text": "x = 1/2 时 S(x)=4",
        "anchor": "start",
        "size": 11,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -0.98,
          18.2
        ],
        "text": "x→1⁻ 时 S(x) 更快趋于 +∞",
        "anchor": "start",
        "size": 11,
        "color": "#9a3f2d"
      }
    ]
  },
  {
    "id": "2026-12-17-泰勒级数",
    "xRange": [
      -6.3,
      6.3
    ],
    "yRange": [
      -2.4,
      2.4
    ],
    "caption": "拖动 n 改变 sin x 在 0 处泰勒多项式的项数：绿色原曲线与红色多项式在原点附近越来越贴合，n 越大贴合区间越宽，远处多项式便迅速偏离。",
    "params": [
      {
        "key": "n",
        "label": "项数 n",
        "min": 1,
        "max": 5,
        "value": 3,
        "step": 1
      }
    ],
    "curves": [
      {
        "expr": "sin(x)",
        "label": "sin x",
        "color": "#1e5c58",
        "width": 2.8
      },
      {
        "expr": "x - x**3/6*min(1,max(0,n-1)) + x**5/120*min(1,max(0,n-2)) - x**7/5040*min(1,max(0,n-3)) + x**9/362880*min(1,max(0,n-4))",
        "label": "n 项泰勒多项式",
        "color": "#9a3f2d",
        "width": 2.6
      },
      {
        "expr": "x",
        "label": "一次近似 x",
        "color": "#b07d2b",
        "dash": true,
        "width": 1.8
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 1.6,
        "label": "P",
        "draggable": true
      }
    ],
    "texts": [
      {
        "at": [
          -6.2,
          2.05
        ],
        "text": "在 x₀=0 处展开：sin x ≈ x − x³/6 + x⁵/120 − …",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-常见函数的麦克劳林展开式",
    "xRange": [
      -1.45,
      1.45
    ],
    "yRange": [
      -4,
      8
    ],
    "caption": "1/(1−x) 的麦克劳林级数只在 |x|<1 的窗口内收敛：拖动项数 n，部分和 1+x+… 在两条虚线之间越来越贴近原曲线，越过 x=±1 后迅速偏离。",
    "params": [
      {
        "key": "n",
        "label": "项数 n",
        "min": 1,
        "max": 6,
        "value": 4,
        "step": 1
      }
    ],
    "curves": [
      {
        "expr": "1/(1-x)",
        "label": "y = 1/(1−x)",
        "color": "#1e5c58",
        "width": 2.8
      },
      {
        "expr": "1 + x + x**2*min(1,max(0,n-2)) + x**3*min(1,max(0,n-3)) + x**4*min(1,max(0,n-4)) + x**5*min(1,max(0,n-5))",
        "label": "部分和 1+x+…",
        "color": "#9a3f2d",
        "width": 2.4
      }
    ],
    "vlines": [
      {
        "x": -1,
        "label": "x = −1",
        "color": "#285586"
      },
      {
        "x": 1,
        "label": "x = 1",
        "color": "#285586"
      }
    ],
    "texts": [
      {
        "at": [
          -1.35,
          7.4
        ],
        "text": "收敛窗：−1 < x < 1",
        "anchor": "start",
        "size": 12,
        "color": "#285586"
      }
    ]
  },
  {
    "id": "2026-12-17-函数值的近似计算",
    "xRange": [
      0,
      0.22
    ],
    "yRange": [
      0.99,
      1.12
    ],
    "caption": "把 √(1+x) 当作真值曲线，T₀=1、T₁=1+x/2、T₂=1+x/2−x²/8 逐项修正；拖动 x₀ 看近似点与真值的竖直误差，项数越多误差越小。",
    "params": [
      {
        "key": "x0",
        "label": "x₀",
        "min": 0,
        "max": 0.2,
        "value": 0.02,
        "step": 0.005
      }
    ],
    "curves": [
      {
        "expr": "sqrt(1+x)",
        "label": "f(x)=√(1+x)",
        "color": "#1e5c58",
        "width": 2.8
      },
      {
        "expr": "1+x/2",
        "label": "T₁(x)=1+x/2",
        "color": "#9a3f2d",
        "width": 2.2
      },
      {
        "expr": "1+x/2-x**2/8",
        "label": "T₂(x)=1+x/2−x²/8",
        "color": "#285586",
        "width": 2.2
      },
      {
        "expr": "1",
        "label": "T₀(x)=1",
        "color": "#6b7473",
        "dash": true,
        "width": 1.6
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "x0",
        "label": "真值 f(x₀)",
        "draggable": true,
        "color": "#1e5c58"
      },
      {
        "curve": 1,
        "xParam": "x0",
        "label": "T₁",
        "draggable": true,
        "color": "#9a3f2d"
      },
      {
        "curve": 2,
        "xParam": "x0",
        "label": "T₂",
        "draggable": true,
        "color": "#285586"
      }
    ],
    "segments": [
      {
        "from": [
          "x0",
          "sqrt(1+x0)"
        ],
        "to": [
          "x0",
          "1+x0/2"
        ],
        "label": "T₁ 误差",
        "labelAt": [
          "x0+0.012",
          "0.5*(sqrt(1+x0)+1+x0/2)"
        ],
        "dash": true,
        "color": "#9a3f2d",
        "width": 1.4
      }
    ],
    "texts": [
      {
        "at": [
          0.003,
          1.108
        ],
        "text": "竖直虚线 = T₁ 与真值的误差",
        "anchor": "start",
        "size": 11.5,
        "color": "#9a3f2d"
      }
    ]
  },
  {
    "id": "2026-12-17-定积分的近似计算",
    "xRange": [
      0,
      1.1
    ],
    "yRange": [
      0,
      1.12
    ],
    "caption": "阴影是 ∫₀ᵇ sin x/x dx 的真值面积（b=1 时约 0.9461）；拖动上限 b 与多项式项数 n，曲线越贴合，用面积代替积分的误差越小。",
    "params": [
      {
        "key": "b",
        "label": "上限 b",
        "min": 0.2,
        "max": 1,
        "value": 1,
        "step": 0.05
      },
      {
        "key": "n",
        "label": "项数 n",
        "min": 1,
        "max": 4,
        "value": 3,
        "step": 1
      }
    ],
    "curves": [
      {
        "expr": "(sin(x)+min(1,max(0,1-abs(x)*1000000000)))/(x+min(1,max(0,1-abs(x)*1000000000)))",
        "label": "y=sin x/x",
        "color": "#1e5c58",
        "width": 2.8
      },
      {
        "expr": "1 - x**2/6*min(1,max(0,n-1)) + x**4/120*min(1,max(0,n-2)) - x**6/5040*min(1,max(0,n-3))",
        "label": "多项式 1−x²/6+x⁴/120−…",
        "color": "#9a3f2d",
        "width": 2.2
      }
    ],
    "areas": [
      {
        "upper": "(sin(x)+min(1,max(0,1-abs(x)*1000000000)))/(x+min(1,max(0,1-abs(x)*1000000000)))",
        "lower": "0",
        "from": 0,
        "to": "b",
        "label": "真值面积 S",
        "color": "#1e5c58"
      }
    ],
    "polygons": [
      {
        "points": [
          [
            0,
            0
          ],
          [
            "b/2",
            0
          ],
          [
            "b/2",
            "sin(b/2)/(b/2)"
          ],
          [
            0,
            1
          ]
        ],
        "label": "梯形",
        "labelAt": [
          "b/4",
          "(1+sin(b/2)/(b/2))/2"
        ],
        "color": "#b07d2b",
        "fillOpacity": 0.08,
        "strokeOpacity": 0.6,
        "width": 1.4
      },
      {
        "points": [
          [
            "b/2",
            0
          ],
          [
            "b",
            0
          ],
          [
            "b",
            "sin(b)/b"
          ],
          [
            "b/2",
            "sin(b/2)/(b/2)"
          ]
        ],
        "color": "#b07d2b",
        "fillOpacity": 0.08,
        "strokeOpacity": 0.6,
        "width": 1.4
      }
    ],
    "points": [
      {
        "curve": 0,
        "xParam": "b",
        "label": "b",
        "draggable": true,
        "color": "#1e5c58"
      }
    ],
    "texts": [
      {
        "at": [
          0.04,
          1.07
        ],
        "text": "阴影 = 曲边梯形面积；棕色折线 = 梯形法",
        "anchor": "start",
        "size": 11.5,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-欧拉公式",
    "xRange": [
      -1.7,
      1.7
    ],
    "yRange": [
      -1.7,
      1.7
    ],
    "caption": "复平面上 e 的 iθ 次方对应单位圆上的点 (cos θ, sin θ)：拖动 θ，看实部投影 cos θ 与虚部投影 sin θ 随角度一起变化。",
    "params": [
      {
        "key": "th",
        "label": "θ",
        "min": 0,
        "max": 6.2832,
        "value": 1.0472,
        "step": 0.05
      }
    ],
    "paramCurves": [
      {
        "xExpr": "cos(t)",
        "yExpr": "sin(t)",
        "tRange": [
          0,
          6.2832
        ],
        "label": "单位圆",
        "color": "#285586",
        "samples": 300
      }
    ],
    "points": [
      {
        "paramCurve": 0,
        "tParam": "th",
        "label": "P",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          0,
          0
        ],
        "to": [
          "cos(th)",
          "sin(th)"
        ],
        "label": "r=1",
        "labelAt": [
          "0.48*cos(th)-0.08",
          "0.48*sin(th)+0.1"
        ],
        "arrow": true,
        "color": "#9a3f2d",
        "width": 2
      },
      {
        "from": [
          "cos(th)",
          "sin(th)"
        ],
        "to": [
          "cos(th)",
          0
        ],
        "label": "sin θ",
        "labelAt": [
          "cos(th)+0.1",
          "0.5*sin(th)"
        ],
        "dash": true,
        "color": "#b07d2b",
        "width": 1.6
      },
      {
        "from": [
          "cos(th)",
          "sin(th)"
        ],
        "to": [
          0,
          "sin(th)"
        ],
        "label": "cos θ",
        "labelAt": [
          "0.5*cos(th)",
          "sin(th)+0.12"
        ],
        "dash": true,
        "color": "#1e5c58",
        "width": 1.6
      }
    ],
    "vlines": [
      {
        "x": 0,
        "label": "虚轴 Im",
        "color": "#6b7473"
      }
    ],
    "hlines": [
      {
        "y": 0,
        "label": "实轴 Re",
        "color": "#6b7473"
      }
    ],
    "texts": [
      {
        "at": [
          -1.55,
          1.48
        ],
        "text": "e 的 iθ 次方 = cos θ + i sin θ",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      },
      {
        "at": [
          -1.55,
          -1.5
        ],
        "text": "横坐标是 cos θ，纵坐标是 sin θ",
        "anchor": "start",
        "size": 11.5,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-傅里叶级数",
    "xRange": [
      -3.65,
      3.65
    ],
    "yRange": [
      -1.85,
      1.85
    ],
    "caption": "奇次谐波叠加逼近方波：拖动项数 n，正弦部分和越来越像阶梯波形，但在跳变处始终保留约 9% 的过冲，这就是吉布斯现象。",
    "params": [
      {
        "key": "n",
        "label": "项数 n",
        "min": 1,
        "max": 6,
        "value": 3,
        "step": 1
      }
    ],
    "curves": [
      {
        "expr": "tanh(20*sin(x))",
        "label": "方波（近似）",
        "color": "#6b7473",
        "dash": true,
        "width": 2
      },
      {
        "expr": "(4/pi)*(sin(x) + sin(3*x)/3*min(1,max(0,n-1)) + sin(5*x)/5*min(1,max(0,n-2)) + sin(7*x)/7*min(1,max(0,n-3)) + sin(9*x)/9*min(1,max(0,n-4)) + sin(11*x)/11*min(1,max(0,n-5)))",
        "label": "部分和 Sₙ(x)",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "sin(x)",
        "label": "基波 sin x",
        "color": "#b07d2b",
        "dash": true,
        "width": 1.6
      }
    ],
    "hlines": [
      {
        "y": 1,
        "label": "1",
        "color": "#6b7473"
      },
      {
        "y": -1,
        "label": "−1",
        "color": "#6b7473"
      }
    ],
    "texts": [
      {
        "at": [
          -3.5,
          1.62
        ],
        "text": "Sₙ(x)=(4/π)(sin x+sin3x/3+sin5x/5+…)",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-狄利克雷收敛定理",
    "xRange": [
      -6.4,
      6.4
    ],
    "yRange": [
      -3.7,
      3.7
    ],
    "caption": "锯齿波 f(x)=x 的部分和除跳变点外处处逼近原波形；在 x=±π 处左右极限分别为 π 与 −π，级数收敛到它们的中点 0，拖动 n 看振幅和尖角的变化。",
    "params": [
      {
        "key": "n",
        "label": "项数 n",
        "min": 1,
        "max": 5,
        "value": 4,
        "step": 1
      }
    ],
    "curves": [
      {
        "expr": "x-2*pi*floor((x+pi)/(2*pi))",
        "label": "锯齿波 f(x)",
        "color": "#6b7473",
        "dash": true,
        "width": 2
      },
      {
        "expr": "2*(sin(x) - sin(2*x)/2*min(1,max(0,n-1)) + sin(3*x)/3*min(1,max(0,n-2)) - sin(4*x)/4*min(1,max(0,n-3)) + sin(5*x)/5*min(1,max(0,n-4)))",
        "label": "部分和 Sₙ(x)",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "vlines": [
      {
        "x": -3.1416,
        "label": "x = −π",
        "color": "#9a3f2d"
      },
      {
        "x": 3.1416,
        "label": "x = π",
        "color": "#9a3f2d"
      }
    ],
    "points": [
      {
        "x": 3.1416,
        "y": 0,
        "label": "跳变中点 0",
        "draggable": false,
        "color": "#9a3f2d"
      }
    ],
    "texts": [
      {
        "at": [
          -6.2,
          3.3
        ],
        "text": "x=π：左极限 π，右极限 −π，级数和 (π−π)/2=0",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  },
  {
    "id": "2026-12-17-奇偶函数的傅里叶级数",
    "xRange": [
      -3.6,
      3.6
    ],
    "yRange": [
      -3.6,
      3.6
    ],
    "caption": "偶函数 |x| 只含余弦项，奇函数 x 只含正弦项：拖动 n，余弦部分和始终关于 y 轴对称，正弦部分和始终关于原点对称。",
    "params": [
      {
        "key": "n",
        "label": "项数 n",
        "min": 1,
        "max": 4,
        "value": 2,
        "step": 1
      }
    ],
    "curves": [
      {
        "expr": "abs(x)",
        "label": "偶函数 |x|",
        "color": "#6b7473",
        "dash": true,
        "width": 2
      },
      {
        "expr": "pi/2 - (4/pi)*(cos(x) + cos(3*x)/9*min(1,max(0,n-1)) + cos(5*x)/25*min(1,max(0,n-2)) + cos(7*x)/49*min(1,max(0,n-3)))",
        "label": "余弦部分和（偶）",
        "color": "#1e5c58",
        "width": 2.4
      },
      {
        "expr": "x",
        "label": "奇函数 x",
        "color": "#6b7473",
        "dash": true,
        "width": 2
      },
      {
        "expr": "2*(sin(x) - sin(2*x)/2*min(1,max(0,n-1)) + sin(3*x)/3*min(1,max(0,n-2)) - sin(4*x)/4*min(1,max(0,n-3)))",
        "label": "正弦部分和（奇）",
        "color": "#9a3f2d",
        "width": 2.4
      }
    ],
    "vlines": [
      {
        "x": 0,
        "label": "y 轴",
        "color": "#285586"
      }
    ],
    "texts": [
      {
        "at": [
          -3.45,
          3.25
        ],
        "text": "偶函数：只含 cos 项，关于 y 轴对称",
        "anchor": "start",
        "size": 12,
        "color": "#1e5c58"
      },
      {
        "at": [
          -3.45,
          -3.3
        ],
        "text": "奇函数：只含 sin 项，关于原点对称",
        "anchor": "start",
        "size": 12,
        "color": "#9a3f2d"
      }
    ]
  },
  {
    "id": "2026-12-17-奇延拓、偶延拓",
    "xRange": [
      -3.6,
      3.6
    ],
    "yRange": [
      -5.2,
      5.2
    ],
    "caption": "f(x)=x+a 在 [0,π] 上作偶延拓得 V 形折线 |x|+a，作奇延拓得关于原点对称、在 x=0 处跳跃的折线；拖动 a 看最低点与跳变高度 2a 的变化。",
    "params": [
      {
        "key": "a",
        "label": "常数 a",
        "min": 0.2,
        "max": 1.5,
        "value": 1,
        "step": 0.1
      }
    ],
    "curves": [
      {
        "expr": "abs(x)+a",
        "label": "偶延拓：|x|+a",
        "color": "#1e5c58",
        "width": 2.6
      },
      {
        "expr": "x + a*x/max(abs(x),0.000000001)",
        "label": "奇延拓",
        "color": "#9a3f2d",
        "width": 2.4
      }
    ],
    "paramCurves": [
      {
        "xExpr": "t",
        "yExpr": "t+a",
        "tRange": [
          0,
          3.1416
        ],
        "label": "原函数 x+a（0≤x≤π）",
        "color": "#285586",
        "samples": 200
      }
    ],
    "points": [
      {
        "curve": 0,
        "x": 0,
        "label": "V 形最低点 (0,a)",
        "draggable": false,
        "color": "#1e5c58"
      },
      {
        "curve": 1,
        "x": 0,
        "label": "跳变中点 0",
        "draggable": false,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          0,
          "-a"
        ],
        "to": [
          0,
          "a"
        ],
        "label": "跳变 2a",
        "labelAt": [
          "0.1",
          "0"
        ],
        "dash": true,
        "color": "#9a3f2d",
        "width": 1.6
      }
    ],
    "vlines": [
      {
        "x": 0,
        "label": "y 轴",
        "color": "#6b7473"
      }
    ],
    "texts": [
      {
        "at": [
          -3.45,
          4.75
        ],
        "text": "偶延拓：沿 y 轴翻折（左右对称）",
        "anchor": "start",
        "size": 12,
        "color": "#1e5c58"
      },
      {
        "at": [
          -3.45,
          -4.8
        ],
        "text": "奇延拓：绕原点旋转 180°（中心对称）",
        "anchor": "start",
        "size": 12,
        "color": "#9a3f2d"
      }
    ]
  },
  {
    "id": "2026-12-17-周期为2l的函数展开成傅里叶级数",
    "xRange": [
      -6.5,
      6.5
    ],
    "yRange": [
      -3.8,
      3.8
    ],
    "caption": "周期 2l 的锯齿波 f(x)=x 的部分和：拖动 l 改变波形的宽度与基频 π/l，拖动 n 增加谐波项数；跳变点 x=±l 处级数收敛到 0。",
    "params": [
      {
        "key": "l",
        "label": "半周期 l",
        "min": 1,
        "max": 3,
        "value": 2,
        "step": 0.25
      },
      {
        "key": "n",
        "label": "项数 n",
        "min": 1,
        "max": 5,
        "value": 3,
        "step": 1
      }
    ],
    "curves": [
      {
        "expr": "x - 2*l*floor((x+l)/(2*l))",
        "label": "周期锯齿波 f(x)",
        "color": "#6b7473",
        "dash": true,
        "width": 2
      },
      {
        "expr": "(2*l/pi)*(sin(pi*x/l) - sin(2*pi*x/l)/2*min(1,max(0,n-1)) + sin(3*pi*x/l)/3*min(1,max(0,n-2)) - sin(4*pi*x/l)/4*min(1,max(0,n-3)) + sin(5*pi*x/l)/5*min(1,max(0,n-4)))",
        "label": "部分和 Sₙ(x)",
        "color": "#1e5c58",
        "width": 2.6
      }
    ],
    "points": [
      {
        "curve": 1,
        "xParam": "l",
        "label": "x=l 处收敛到 0",
        "draggable": true,
        "color": "#9a3f2d"
      }
    ],
    "segments": [
      {
        "from": [
          "l",
          "-l"
        ],
        "to": [
          "l",
          "l"
        ],
        "label": "x=l",
        "labelAt": [
          "l+0.12",
          "1.6"
        ],
        "dash": true,
        "color": "#9a3f2d",
        "width": 1.4
      },
      {
        "from": [
          "-l",
          "-l"
        ],
        "to": [
          "-l",
          "l"
        ],
        "label": "x=−l",
        "labelAt": [
          "-l-0.12",
          "1.6"
        ],
        "dash": true,
        "color": "#9a3f2d",
        "width": 1.4
      }
    ],
    "texts": [
      {
        "at": [
          -6.3,
          3.42
        ],
        "text": "周期 T=2l，基频 π/l；波形随 l 拉伸或压缩",
        "anchor": "start",
        "size": 12,
        "color": "#3d4a4e"
      }
    ]
  }
];

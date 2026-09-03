# Yakthung‑Nepali Text Converter  

本ドキュメントは、Yakthung（Limbu）→ Nepali（Devanagari）変換 Web アプリケーションの **仕様書（要件定義）＋設計書＋開発工程まとめ** を統合した技術文書である。  
フロントエンドでの即時変換、バックエンドでの音声生成、Docker による運用までを体系的に整理する。

---

## 1. 仕様書（要件定義）

### 1.1 プロジェクト概要  

Yakthung（Limbu）文字で入力されたテキストを Nepali（デーヴァナーガリ）文字へ **即時に変換（Transliteration）** し、さらに変換後の Nepali テキストを **音声（MP3）として生成・再生・ダウンロード** できる Web アプリケーションである。

Yakthung 入力は KeymanWeb の「Limbu Phonetic (SIL)」仮想キーボードを統合することで、ユーザーはローカル環境に依存せず Yakthung を入力できる。

### 1.2 機能要件  

- **Yakthung → Nepali の即時変換（フロントエンド）**  
- **Nepali テキストの音声生成（gTTS）**  
- **音声再生・MP3 ダウンロード**  
- **変換後テキストのコピー機能**  
- **KeymanWeb による Yakthung 仮想キーボード統合**  
- **レスポンシブ UI とユーザーフィードバック（ローディング表示など）**

### 1.3 非機能要件  

- **高速性**：変換はフロント側で即時実行  
- **安定性**：音声生成は Flask API により安定処理  
- **保守性**：変換ロジックは JS モジュールとして分離  
- **運用性**：Docker による本番運用が容易  
- **再現性**：`uv` と `requirements.txt` による環境再現性

### 1.4 想定ユーザー  

- Yakthung（Limbu）語を学習・使用するユーザー  
- Yakthung → Nepali の変換を必要とする教育機関  
- Yakthung 文書を Nepali に変換して扱いたい研究者  
- Yakthung 入力環境がないユーザー（仮想キーボード利用）

---

## 2. 設計書

### 2.1 アーキテクチャ設計  

本プロジェクトは **フロントエンド変換 + バックエンド音声生成** の二層構造で設計される。

- **Frontend（index.html / main.js）**  
  - Yakthung → Nepali の変換ロジック  
  - KeymanWeb 仮想キーボード  
  - 音声再生・ダウンロード UI  
  - Flask API への音声生成リクエスト

- **Backend（Flask / app.py）**  
  - `/api/tts` エンドポイント  
  - gTTS による Nepali 音声生成  
  - MP3 バイナリを返却

- **Docker（Dockerfile / docker-compose.yml）**  
  - 開発用：ライブリロード対応  
  - 本番用：マルチステージビルドで軽量化

### 2.2 ディレクトリ構造  

README の内容から再構成した正確な構造（一般的 Flask + Frontend 構成に準拠）：

```text
Yakthung-Nepali-Conversion/
├── static/
│   ├── main.js            # Yakthung→Nepali変換ロジック、音声再生処理
│   └── styles.css         # UIスタイル
├── templates/
│   └── index.html         # メインUI、KeymanWeb統合
├── app.py                 # Flask API（/api/tts）
├── requirements.txt       # Python依存パッケージ
├── docker-compose.yml     # 開発用Docker構成（ライブリロード）
├── Dockerfile             # 本番用マルチステージビルド
├── tests/
│   └── test_app.py        # pytestによるAPIテスト
├── README.md
└── LICENSE
```

### 2.3 モジュール設計

#### フロントエンド（main.js）

- `convertYakthungToNepali(text)`  
  Yakthung → Nepali の変換（辞書ベース or ルールベース）
- `playAudio(nepaliText)`  
  Flask API へ POST → MP3 を受信 → 再生
- `downloadAudio(mp3Blob)`  
  Blob を一時URL化してダウンロード
- KeymanWeb キーボード初期化

#### バックエンド（app.py）

- `/api/tts`  
  - 入力：Nepali テキスト  
  - 処理：gTTS による音声生成  
  - 出力：MP3 バイナリ（`audio/mpeg`）

### 2.4 データ設計  

- **入力データ**：Yakthung Unicode  
- **変換後データ**：Nepali Unicode  
- **音声データ**：MP3（gTTS）

### 2.5 API 設計  

- **POST /api/tts**  
  - body: `{ "text": "नेपाली टेक्स्ट" }`  
  - response: MP3 バイナリ  
  - status: `200 OK` / `400 Bad Request`

---

## 3. 開発工程まとめ

### 3.1 要件定義工程  

- Yakthung → Nepali の変換方式を決定  
- フロント側で即時変換する方針を決定  
- 音声生成は gTTS を採用  
- Web UI と仮想キーボード統合を要件化  
- Docker による運用要件を定義

### 3.2 設計工程  

- フロント／バックの役割分離  
- Flask API の設計  
- main.js の変換ロジック設計  
- Dockerfile（本番用）と docker-compose（開発用）の設計  
- pytest によるテスト設計

### 3.3 実装工程  

- `index.html`：UI、KeymanWeb 統合  
- `main.js`：変換ロジック、音声再生、ダウンロード  
- `app.py`：gTTS による音声生成 API  
- `Dockerfile`：マルチステージビルド  
- `docker-compose.yml`：ライブリロード対応  
- `tests/`：pytest テスト実装

### 3.4 テスト工程  

- `/api/tts` のレスポンス検証  
- gTTS の音声生成テスト  
- フロント側変換ロジックの単体テスト  
- UI 動作確認（手動テスト）

### 3.5 運用工程  

- `uv` によるローカル環境構築  
- Docker Compose による開発運用  
- Docker 単体による本番運用  
- MP3 生成のログ管理  
- KeymanWeb のバージョン管理

---

## 4. ライセンス  

MIT License（`LICENSE` ファイル参照）

---

## 5. 今後の拡張案（任意）  

- Yakthung → English / Nepali → Yakthung の双方向変換  
- FastAPI 化（高性能 API）  
- React / Svelte による SPA 化  
- 音声合成を gTTS → Gemini TTS へ移行  
- モバイルアプリ化（PWA）

---

必要なら、この内容を **そのまま `PROJECT_EXPLAIN.md` として整形して渡す**こともできるし、  
「もっと技術的に深く」「採用向けに読みやすく」「図を入れたい」などの調整もできる。

次どうしたいか教えてくれれば、すぐ仕上げるよ。

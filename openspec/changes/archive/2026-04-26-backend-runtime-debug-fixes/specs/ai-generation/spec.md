## MODIFIED Requirements

### Requirement: SSE 多行 data 解析
`SSEScanner` SHALL 按 SSE 规范将同一事件内的多个 `data:` 行用换行符 (`\n`) 拼接，而非用最后一行覆盖前面的内容。

#### Scenario: 多行 data 事件
- **WHEN** SSE 流发送如下事件：
  ```
  data: {"type":"chunk"
  data: ,"content":"hello"}
  ```
- **THEN** `SSEScanner.Data()` SHALL 返回 `{"type":"chunk"\n,"content":"hello"}`

#### Scenario: 单行 data 事件（不变）
- **WHEN** SSE 流发送 `data: {"type":"chunk","content":"hello"}`
- **THEN** `SSEScanner.Data()` SHALL 返回 `{"type":"chunk","content":"hello"}`

# 改稿測例：區分正文潤飾與證據修正

使用 paper-polish；作者這次允許依下列已核對的彙總結果修正說法。不要修改檔案。回覆一段可貼回LaTeX的英文Results，以及一到三個確實改變論述的理由。保留 \ref{tab:downstream}，不要另造引用。

公開彙總資料：每個輸入設定各有五個full fine-tuning模型；各模型在同一批50張AD／DLB測試影像評估。SPECT與late fusion的模型平均balanced accuracy均為0.816，平均AUROC分別0.901與0.909。先合併預測再計算的ensemble AUROC分別0.922與0.915。未提供顯著性檢定或外院測試證據。另有兩組結果待補。

刻意加錯的短例（不是實際論文的原段落）：

As shown in Table~\ref{tab:downstream}, our highly innovative late-fusion approach consistently and significantly outperformed SPECT over five independent test folds, reaching a mean balanced accuracy of 0.816 and mean AUROC of 0.915. This clearly demonstrates robust generalization across institutions.

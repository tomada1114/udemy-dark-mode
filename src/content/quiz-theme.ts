/**
 * The dark theme's rules for quizzes and practice tests: the question list,
 * the question pane, the answers and the results.
 */
export const QUIZ_THEME_CSS = `
[class*="quiz-page-layout--container"],
[class*="test-timer--wrapper"],
[class*="question-navigation-item--item--"],
[class*="results-page--result-title"],
[class*="result-pane--question-result-pane"],
[class*="detailed-result-panel--question-container"],
[class*="question-details--pt-question"] {
  background-color: #1c1d1f !important;
}
[class*="question-navigation-item--item--"]:hover,
[class*="question-navigation-item--highlight--"] {
  background-color: #33343c !important;
}
[class*="alert-banner-module--alert-banner--"]:not([class*="alert-banner-module--solid"]),
[class*="result-pane--answer-result-pane"],
[class*="answer-result-pane--answer-skipped"],
[class*="overall-explanation-pane--overall-explanation"],
[class*="domain-pane--domain-pane--"],
[class*="question-details--answer--"],
[class*="fitb-quiz-answer--display-answer"],
[class*="test-timer--progress"],
[class*="control-bar-dropdown--menu--"]:not([class*="control-bar-dropdown--menu-dark"]) {
  background-color: #26272c !important;
}
[class*="answer-result-pane--answer-skipped"],
[class*="answer-result-pane--answer-correct--"],
[class*="answer-result-pane--answer-incorrect--"],
[class*="answer-result-pane--answer-selection-icon"] .ud-icon,
[class*="question-list--question-text"],
[class*="curriculum-item-controls--control-bar-btn"],
[class*="control-bar-dropdown--trigger"],
[class*="control-bar-dropdown--menu--"] .ud-block-list-item {
  color: #e6e6ec !important;
}
[class*="answer-result-pane--answer-correct--"],
[class*="mc-quiz-answer--answer--"][class*="mc-quiz-answer--correct--"] {
  background-color: #17352a !important;
}
[class*="answer-result-pane--answer-incorrect--"],
[class*="mc-quiz-answer--answer--"][class*="mc-quiz-answer--incorrect--"] {
  background-color: #3f2024 !important;
}
[class*="question-navigation-item--correct-label"],
[class*="mc-quiz-answer--positive"],
[class*="mc-quiz-answer--correct--"] [class*="mc-quiz-answer--correctness"] {
  color: #8cd3b0 !important;
}
[class*="question-navigation-item--incorrect-label"],
[class*="mc-quiz-answer--negative"],
[class*="mc-quiz-answer--incorrect--"] [class*="mc-quiz-answer--correctness"] {
  color: #ffa39a !important;
}
[class*="question-navigation-item--skip-label"],
[class*="result-pane--answer-status-label"],
[class*="mc-quiz-answer--subdued"] {
  color: #a3a3b2 !important;
}
[class*="test-timer--quiz-progress"] {
  background-color: #3a3a46 !important;
}
[class*="test-timer--quiz-progress"] [class*="meter-module--meter--"] {
  background-color: #a78bfa !important;
}
.rt-scaffolding :not(pre) > code,
[class*="result-pane--question-format"] :is(code, pre),
[class*="result-pane--answer-format"] :is(code, pre) {
  background-color: #33343c !important;
  color: #f4bf6a !important;
}
.ud-fake-toggle-input {
  border-color: #a3a3b2 !important;
}
/* Udemy hides an unchecked box's tick by drawing it white on white. */
.ud-real-toggle-input:not(:checked, :indeterminate)
  ~ .ud-fake-toggle-checkbox:not(.ud-fake-toggle-indeterminate-checkbox) {
  color: transparent !important;
}
.ud-btn-link-underline,
[class*="alert-banner-module--alert-banner--"]:not([class*="alert-banner-module--solid"])
  .ud-btn-ghost {
  color: #c4b5fd !important;
}
`;

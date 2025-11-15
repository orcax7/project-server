module.exports = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Enforce consistent loop style (forEach, for...of, or for)",
      category: "Best Practices",
      recommended: false,
    },
    fixable: "code",
    schema: [
      {
        enum: ["forEach", "for-of", "for"],
      },
    ],
    messages: {
      preferForEach: "Use `.forEach()` instead of `for` or `for...of`.",
      preferForOf: "Use `for...of` instead of `.forEach()` or `for`.",
      preferFor: "Use `for` loop instead of `.forEach()` or `for...of`.",
    },
  },

  create(context) {
    const preferredStyle = context.options[0] || "forEach";

    return {
      CallExpression(node) {
        if (
          node.callee.property &&
          node.callee.property.name === "forEach" &&
          preferredStyle !== "forEach"
        ) {
          context.report({
            node,
            messageId: preferredStyle === "for-of" ? "preferForOf" : "preferFor",
            fix(fixer) {
              const sourceCode = context.getSourceCode();
              const arrayName = sourceCode.getText(node.callee.object);
              const callback = node.arguments[0];

              if (preferredStyle === "for-of") {
                return fixer.replaceText(
                  node,
                  `for (const ${callback.params[0].name} of ${arrayName}) { ${callback.body.body
                    .map((s) => sourceCode.getText(s))
                    .join("\n")} }`
                );
              }

              if (preferredStyle === "for") {
                return fixer.replaceText(
                  node,
                  `for (let i = 0; i < ${arrayName}.length; i++) { ${callback.params[0].name} = ${arrayName}[i]; ${callback.body.body
                    .map((s) => sourceCode.getText(s))
                    .join("\n")} }`
                );
              }
            },
          });
        }
      },
    };
  },
};

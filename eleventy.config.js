import { HtmlBasePlugin } from "@11ty/eleventy";

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/images");
  eleventyConfig.addPassthroughCopy("src/files");
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });

  // Every lesson of every course, as one list, so each gets its own page.
  eleventyConfig.addGlobalData("allLessons", async () => {
    const { default: courses } = await import("./src/_data/courses.json", { with: { type: "json" } });
    const out = [];
    for (const c of courses) {
      c.lessons.forEach((l, i) => {
        out.push({ ...l, course: c, index: i, number: i + 1,
          prev: i > 0 ? i : null, next: i < c.lessons.length - 1 ? i + 2 : null });
      });
    }
    return out;
  });

  eleventyConfig.addFilter("slice", (arr, a, b) => arr.slice(a, b));
  eleventyConfig.addFilter("langs", (posts) => [...new Set(posts.map((p) => p.language))]);

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md"],
    htmlTemplateEngine: "njk",
  };
}

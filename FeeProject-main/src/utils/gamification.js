export const dayKey = (value) => {
  const d = value ? new Date(value) : new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// Number of days in a row (ending today or yesterday) that appear in the list.
export function streakFromDates(dates) {
  const set = new Set(dates);
  const d = new Date();
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (set.has(dayKey(d))) {
    streak += 1;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function computeLeaderboard(cls, results, subs) {
  const works = cls.posts.filter((p) => p.type === "assignment" || p.type === "quiz");

  const rows = cls.members
    .map((member) => {
      let points = 0;
      let done = 0;
      let perfect = false;
      let played = false;
      const dates = [];

      works.forEach((post) => {
        if (post.type === "quiz") {
          const mine = results.filter((r) => r.quizId === post.quizId && r.studentId === member.id);
          if (mine.length) {
            const best = Math.max(...mine.map((r) => r.percentage));
            done += 1;
            played = true;
            points += best;
            if (best === 100) perfect = true;
            mine.forEach((r) => dates.push(dayKey(r.attemptedAt)));
          }
        } else {
          const sub = subs.find((s) => s.postId === post.id && s.studentId === member.id);
          if (sub) {
            done += 1;
            points += 20;
            if (sub.score !== null && post.points) points += Math.round((sub.score / post.points) * 30);
            dates.push(dayKey(sub.submittedAt));
          }
        }
      });

      const streak = streakFromDates(dates);
      const badges = [];
      if (played) badges.push("🚀 First quiz");
      if (perfect) badges.push("💯 Perfect score");
      if (streak >= 3) badges.push(`🔥 ${streak}-day streak`);
      if (works.length > 0 && done === works.length) badges.push("📚 All work done");

      return { member, points, done, total: works.length, streak, badges };
    })
    .sort((a, b) => b.points - a.points);

  if (rows[0] && rows[0].points > 0) rows[0].badges.unshift("🥇 Top of the class");
  return rows;
}

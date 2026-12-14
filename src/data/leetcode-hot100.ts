export type LeetCodeDifficulty = "简单" | "中等" | "困难";

export interface LeetCodeProblemSpec {
  /** Official LeetCode problem number */
  number: number;
  /** Official LeetCode slug for https://leetcode.cn/problems/<slug>/ */
  slug: string;
  title: string;
  difficulty: LeetCodeDifficulty;
  topic: string;
  /** Concise problem description so user can think before viewing solution */
  prompt: string;
  /** Optimal approach & core intuition */
  approach: string;
  timeComplexity: string;
  spaceComplexity: string;
  pitfalls: string;
  javaSnippet: string;
}

/**
 * Curated LeetCode Hot 100 official problem list (100 problems, verified IDs & slugs).
 * Rotated 2 problems/day deterministically so 50 days completes the entire Hot 100.
 */
export const LEETCODE_HOT_100: readonly LeetCodeProblemSpec[] = [
  // ==================== 1. 哈希 (3) ====================
  {
    number: 1,
    slug: "two-sum",
    title: "两数之和",
    difficulty: "简单",
    topic: "哈希",
    prompt: "给定整数数组 nums 和目标值 target，找出和为 target 的两个整数并返回它们的数组下标（同一元素不可重复使用）。",
    approach: "一次遍历 + HashMap 存储「已遍历数值 -> 下标」。每访问 nums[i] 时查询 target - nums[i] 是否已在表内，命中即返回，否则写入当前值。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    pitfalls: "先查后存，避免同一元素被自己匹配两次（例如 target=6 且 nums[i]=3）。",
    javaSnippet: `Map<Integer, Integer> map = new HashMap<>();
for (int i = 0; i < nums.length; i++) {
    int need = target - nums[i];
    if (map.containsKey(need)) return new int[]{map.get(need), i};
    map.put(nums[i], i);
}
return new int[0];`,
  },
  {
    number: 49,
    slug: "group-anagrams",
    title: "字母异位词分组",
    difficulty: "中等",
    topic: "哈希",
    prompt: "给定字符串数组 strs，将所有字母异位词（字母种类和数量完全相同但排列不同）组合在一起返回。",
    approach: "为每个字符串构造规范键：将字符数组排序后转 String（或 26 维频次编码），用 Map<String, List<String>> 分组收集。",
    timeComplexity: "O(nk log k)",
    spaceComplexity: "O(nk)",
    pitfalls: "若用频次数组编码键，需加分隔符（如 #1#0...）避免 '1'+'12' 与 '11'+'2' 冲突。",
    javaSnippet: `Map<String, List<String>> map = new HashMap<>();
for (String s : strs) {
    char[] arr = s.toCharArray();
    Arrays.sort(arr);
    map.computeIfAbsent(new String(arr), k -> new ArrayList<>()).add(s);
}
return new ArrayList<>(map.values());`,
  },
  {
    number: 128,
    slug: "longest-consecutive-sequence",
    title: "最长连续序列",
    difficulty: "中等",
    topic: "哈希",
    prompt: "给定未排序整数数组 nums，要求在 O(n) 时间内找出数字连续的最长序列长度（不要求在原数组中连续）。",
    approach: "全部放入 HashSet 去重；仅当 num - 1 不在集合中时，才将 num 视为连续段起点不断向右枚举 num+1，保证每个元素最多被访问两次。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    pitfalls: "一定要遍历去重后的 Set 而不是原 nums，否则重复起点会导致退化为 O(n²)。",
    javaSnippet: `Set<Integer> set = new HashSet<>();
for (int x : nums) set.add(x);
int ans = 0;
for (int x : set) {
    if (!set.contains(x - 1)) {
        int cur = x;
        while (set.contains(cur + 1)) cur++;
        ans = Math.max(ans, cur - x + 1);
    }
}
return ans;`,
  },

  // ==================== 2. 双指针 (4) ====================
  {
    number: 283,
    slug: "move-zeroes",
    title: "移动零",
    difficulty: "简单",
    topic: "双指针",
    prompt: "给定数组 nums，原地将所有 0 移动到数组末尾，同时保持非零元素的相对顺序。",
    approach: "快慢指针：slow 指向下一个非零元素应写入的位置，fast 向右扫描，遇非零元素与 slow 交换并推进 slow。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "仅当 slow != fast 时交换可减少无意义写入。",
    javaSnippet: `int slow = 0;
for (int fast = 0; fast < nums.length; fast++) {
    if (nums[fast] != 0) {
        int tmp = nums[slow];
        nums[slow++] = nums[fast];
        nums[fast] = tmp;
    }
}`,
  },
  {
    number: 11,
    slug: "container-with-most-water",
    title: "盛最多水的容器",
    difficulty: "中等",
    topic: "双指针",
    prompt: "给定长度 n 的整数数组 height，找出两条垂线与 x 轴构成容器，使其能够容纳最多的水。",
    approach: "左右指针从两端向中间逼近：面积由较短板决定，每次移动较短一侧指针才有可能获得更大高度并补偿宽度减少。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "移动较高一侧永远不可能得到更大面积，因为宽度变小且高度受限于原短板。",
    javaSnippet: `int l = 0, r = height.length - 1, ans = 0;
while (l < r) {
    int area = Math.min(height[l], height[r]) * (r - l);
    ans = Math.max(ans, area);
    if (height[l] < height[r]) l++; else r--;
}
return ans;`,
  },
  {
    number: 15,
    slug: "3sum",
    title: "三数之和",
    difficulty: "中等",
    topic: "双指针",
    prompt: "给定整数数组 nums，找出所有和为 0 且不重复的三元组 [nums[i], nums[j], nums[k]]。",
    approach: "先排序，外层枚举第一个数 nums[i]（若 >0 直接剪枝），内层用左右双指针在 [i+1, n-1] 查找两数之和为 -nums[i]，三处都要跳过重复值。",
    timeComplexity: "O(n²)",
    spaceComplexity: "O(log n)",
    pitfalls: "去重必须比较 nums[i] == nums[i-1] 而非 nums[i+1]，否则会漏掉 [-1,-1,2] 合法解。",
    javaSnippet: `Arrays.sort(nums);
List<List<Integer>> res = new ArrayList<>();
for (int i = 0; i < nums.length - 2 && nums[i] <= 0; i++) {
    if (i > 0 && nums[i] == nums[i - 1]) continue;
    int l = i + 1, r = nums.length - 1;
    while (l < r) {
        int s = nums[i] + nums[l] + nums[r];
        if (s == 0) {
            res.add(Arrays.asList(nums[i], nums[l++], nums[r--]));
            while (l < r && nums[l] == nums[l - 1]) l++;
            while (l < r && nums[r] == nums[r + 1]) r--;
        } else if (s < 0) l++; else r--;
    }
}
return res;`,
  },
  {
    number: 42,
    slug: "trapping-rain-water",
    title: "接雨水",
    difficulty: "困难",
    topic: "双指针",
    prompt: "给定 n 个非负整数表示宽度为 1 的柱子高度图，计算按此排列的柱子下雨后能接多少雨水。",
    approach: "双指针维护 leftMax 与 rightMax：哪侧最大值较小，该侧当前柱子上方能接的水量就已确定，直接累加并推进指针。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "也可以用单调递减栈按行累加，面试常要求同时讲清双指针 O(1) 空间与单调栈思路。",
    javaSnippet: `int l = 0, r = height.length - 1, lMax = 0, rMax = 0, ans = 0;
while (l < r) {
    lMax = Math.max(lMax, height[l]);
    rMax = Math.max(rMax, height[r]);
    if (lMax < rMax) ans += lMax - height[l++];
    else ans += rMax - height[r--];
}
return ans;`,
  },

  // ==================== 3. 滑动窗口 (2) ====================
  {
    number: 3,
    slug: "longest-substring-without-repeating-characters",
    title: "无重复字符的最长子串",
    difficulty: "中等",
    topic: "滑动窗口",
    prompt: "给定字符串 s，找出其中不含有重复字符的最长连续子串的长度。",
    approach: "滑动窗口 + int[128]（或 HashMap）记录字符最后出现下标。右指针扩张遇到重复字符时，左指针跳至 max(left, lastPos + 1)。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "左指针只能向右单调移动，切忌直接令 left = lastPos + 1 导致回退。",
    javaSnippet: `int[] last = new int[128];
Arrays.fill(last, -1);
int left = 0, ans = 0;
for (int r = 0; r < s.length(); r++) {
    char c = s.charAt(r);
    if (last[c] >= left) left = last[c] + 1;
    last[c] = r;
    ans = Math.max(ans, r - left + 1);
}
return ans;`,
  },
  {
    number: 438,
    slug: "find-all-anagrams-in-a-string",
    title: "找到字符串中所有字母异位词",
    difficulty: "中等",
    topic: "滑动窗口",
    prompt: "给定字符串 s 和 p，找到 s 中所有 p 的字母异位词子串，返回这些子串的起始索引。",
    approach: "定长滑动窗口（长度 p.length()），维护 26 维字母频次差数组 diff 与非零计数，窗口右移时 O(1) 更新进出字符。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "先判 s.length() < p.length() 直接返回空列表。",
    javaSnippet: `List<Integer> ans = new ArrayList<>();
if (s.length() < p.length()) return ans;
int[] cntP = new int[26], cntS = new int[26];
for (int i = 0; i < p.length(); i++) { cntP[p.charAt(i) - 'a']++; cntS[s.charAt(i) - 'a']++; }
if (Arrays.equals(cntP, cntS)) ans.add(0);
for (int i = p.length(); i < s.length(); i++) {
    cntS[s.charAt(i) - 'a']++;
    cntS[s.charAt(i - p.length()) - 'a']--;
    if (Arrays.equals(cntP, cntS)) ans.add(i - p.length() + 1);
}
return ans;`,
  },

  // ==================== 4. 子串 (3) ====================
  {
    number: 560,
    slug: "subarray-sum-equals-k",
    title: "和为 K 的子数组",
    difficulty: "中等",
    topic: "子串",
    prompt: "给定整数数组 nums（含负数）和整数 k，统计并返回数组中和为 k 的连续子数组个数。",
    approach: "前缀和 + HashMap 记录各前缀和出现次数（初始化 map.put(0, 1)）。遍历累加 pre，每次将 map.getOrDefault(pre - k, 0) 计入答案。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    pitfalls: "数组中存在负数和 0，不能用滑动窗口！必须用前缀和 + 哈希表。",
    javaSnippet: `Map<Integer, Integer> map = new HashMap<>();
map.put(0, 1);
int pre = 0, ans = 0;
for (int x : nums) {
    pre += x;
    ans += map.getOrDefault(pre - k, 0);
    map.merge(pre, 1, Integer::sum);
}
return ans;`,
  },
  {
    number: 239,
    slug: "sliding-window-maximum",
    title: "滑动窗口最大值",
    difficulty: "困难",
    topic: "子串",
    prompt: "给定整数数组 nums 和窗口大小 k，滑动窗口每次右移一位，返回每个窗口内的最大值数组。",
    approach: "单调递减双端队列存下标：入队前弹出队尾所有 <= nums[i] 的下标，若队头下标滑出窗口（<= i - k）则出队，队头即当前最大值。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(k)",
    pitfalls: "队列存下标而非数值，便于 O(1) 判断队头是否已过期。",
    javaSnippet: `Deque<Integer> q = new ArrayDeque<>();
int[] ans = new int[nums.length - k + 1];
for (int i = 0; i < nums.length; i++) {
    while (!q.isEmpty() && nums[q.peekLast()] <= nums[i]) q.pollLast();
    q.offerLast(i);
    if (q.peekFirst() <= i - k) q.pollFirst();
    if (i >= k - 1) ans[i - k + 1] = nums[q.peekFirst()];
}
return ans;`,
  },
  {
    number: 76,
    slug: "minimum-window-substring",
    title: "最小覆盖子串",
    difficulty: "困难",
    topic: "子串",
    prompt: "给定字符串 s 和 t，在 O(m+n) 时间内找出 s 中涵盖 t 所有字符（含频次）的最小子串。",
    approach: "滑动窗口 + 需求计数 need[128] + 欠缺总字符数 missing。右扩消耗 need，当 missing == 0 时不断收缩左边界更新最短区间。",
    timeComplexity: "O(m + n)",
    spaceComplexity: "O(1)",
    pitfalls: "只有当 need[c] > 0 时右扩才递减 missing；收缩时 need[lc] == 0 才递增 missing。",
    javaSnippet: `int[] need = new int[128];
for (char c : t.toCharArray()) need[c]++;
int l = 0, missing = t.length(), start = 0, minLen = Integer.MAX_VALUE;
for (int r = 0; r < s.length(); r++) {
    if (need[s.charAt(r)]-- > 0) missing--;
    while (missing == 0) {
        if (r - l + 1 < minLen) { minLen = r - l + 1; start = l; }
        if (++need[s.charAt(l++)] > 0) missing++;
    }
}
return minLen == Integer.MAX_VALUE ? "" : s.substring(start, start + minLen);`,
  },

  // ==================== 5. 普通数组 (5) ====================
  {
    number: 53,
    slug: "maximum-subarray",
    title: "最大子数组和",
    difficulty: "中等",
    topic: "普通数组",
    prompt: "给定整数数组 nums，找出一个具有最大和的连续子数组（至少包含一个元素），返回其最大和。",
    approach: "Kadane 动态规划：cur = max(nums[i], cur + nums[i])，若前面累积和为负则果断舍弃重新开始。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "数组全为负数时，ans 必须初始化为 nums[0] 而非 0。",
    javaSnippet: `int cur = nums[0], ans = nums[0];
for (int i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    ans = Math.max(ans, cur);
}
return ans;`,
  },
  {
    number: 56,
    slug: "merge-intervals",
    title: "合并区间",
    difficulty: "中等",
    topic: "普通数组",
    prompt: "给定若干区间的集合 intervals，请合并所有重叠区间，并返回不重叠的区间数组。",
    approach: "按左端点升序排序；遍历时若当前区间左端 <= 结果末尾右端，则合并更新右端为 max，否则追加新区间。",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(log n)",
    pitfalls: "比较器用 Integer.compare(a[0], b[0]) 防止大数相减溢出。",
    javaSnippet: `Arrays.sort(intervals, Comparator.comparingInt(a -> a[0]));
List<int[]> res = new ArrayList<>();
for (int[] iv : intervals) {
    if (res.isEmpty() || res.get(res.size() - 1)[1] < iv[0]) res.add(iv);
    else res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], iv[1]);
}
return res.toArray(new int[0][]);`,
  },
  {
    number: 189,
    slug: "rotate-array",
    title: "轮转数组",
    difficulty: "中等",
    topic: "普通数组",
    prompt: "给定整数数组 nums，原地将数组中的元素向右轮转 k 个位置（k 非负）。",
    approach: "三次翻转法：k %= n，先整体翻转 [0, n-1]，再分别翻转 [0, k-1] 和 [k, n-1]，实现 O(1) 原地轮转。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "必须先对 k 取模 n，防止 k >= n 越界。",
    javaSnippet: `int n = nums.length;
k %= n;
reverse(nums, 0, n - 1);
reverse(nums, 0, k - 1);
reverse(nums, k, n - 1);`,
  },
  {
    number: 238,
    slug: "product-of-array-except-self",
    title: "除自身以外数组的乘积",
    difficulty: "中等",
    topic: "普通数组",
    prompt: "给定整数数组 nums，返回数组 answer，其中 answer[i] 等于除 nums[i] 外其余各元素乘积，要求 O(n) 且不能使用除法。",
    approach: "前缀积 × 后缀积：先从左到右把前缀积写入 answer[i]，再从右到左用单变量 suffix 累乘后缀积更新 answer[i]。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "输出数组不计入额外空间，因此后缀积只用一个标量变量即可达到 O(1) 额外空间。",
    javaSnippet: `int n = nums.length;
int[] ans = new int[n];
ans[0] = 1;
for (int i = 1; i < n; i++) ans[i] = ans[i - 1] * nums[i - 1];
int suf = 1;
for (int i = n - 1; i >= 0; i--) { ans[i] *= suf; suf *= nums[i]; }
return ans;`,
  },
  {
    number: 41,
    slug: "first-missing-positive",
    title: "缺失的第一个正数",
    difficulty: "困难",
    topic: "普通数组",
    prompt: "给定未排序整数数组 nums，要求时间 O(n)、常数级额外空间，找出其中没有出现的最小正整数。",
    approach: "原地哈希：答案必在 [1, n+1]。把每个在 [1, n] 内的值 x 不断交换归位到下标 x-1，最后找第一个 nums[i] != i + 1。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "while 条件必须判断 nums[x - 1] != x，防止重复数字造成死循环。",
    javaSnippet: `int n = nums.length;
for (int i = 0; i < n; i++) {
    while (nums[i] > 0 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
        int j = nums[i] - 1, tmp = nums[j];
        nums[j] = nums[i]; nums[i] = tmp;
    }
}
for (int i = 0; i < n; i++) if (nums[i] != i + 1) return i + 1;
return n + 1;`,
  },

  // ==================== 6. 矩阵 (4) ====================
  {
    number: 73,
    slug: "set-matrix-zeroes",
    title: "矩阵置零",
    difficulty: "中等",
    topic: "矩阵",
    prompt: "给定 m × n 矩阵，如果一个元素为 0，则将其所在行和列的所有元素都设为 0，要求原地算法。",
    approach: "复用矩阵第一行和第一列作为标记位，额外用两个布尔值记录首行首列原本是否含 0，即可实现 O(1) 额外空间。",
    timeComplexity: "O(mn)",
    spaceComplexity: "O(1)",
    pitfalls: "回填 0 时应先处理内部子矩阵 (1..m-1, 1..n-1)，最后再处理首行首列。",
    javaSnippet: `int m = matrix.length, n = matrix[0].length;
boolean r0 = false, c0 = false;
for (int j = 0; j < n; j++) if (matrix[0][j] == 0) r0 = true;
for (int i = 0; i < m; i++) if (matrix[i][0] == 0) c0 = true;
for (int i = 1; i < m; i++)
    for (int j = 1; j < n; j++)
        if (matrix[i][j] == 0) matrix[i][0] = matrix[0][j] = 0;`,
  },
  {
    number: 54,
    slug: "spiral-matrix",
    title: "螺旋矩阵",
    difficulty: "中等",
    topic: "矩阵",
    prompt: "给定 m × n 矩阵 matrix，请按照顺时针螺旋顺序返回矩阵中的所有元素。",
    approach: "维护上下左右四条边界 top/bottom/left/right，按右→下→左→上循环收缩，每走完一条边立刻检查边界是否交叉。",
    timeComplexity: "O(mn)",
    spaceComplexity: "O(1)",
    pitfalls: "单行或单列矩阵在走完向右/向下后可能已越界，向左/向上前必须判 top <= bottom 与 left <= right。",
    javaSnippet: `int t = 0, b = m.length - 1, l = 0, r = m[0].length - 1;
List<Integer> res = new ArrayList<>();
while (t <= b && l <= r) {
    for (int j = l; j <= r; j++) res.add(m[t][j]); t++;
    for (int i = t; i <= b; i++) res.add(m[i][r]); r--;
    if (t <= b) { for (int j = r; j >= l; j--) res.add(m[b][j]); b--; }
    if (l <= r) { for (int i = b; i >= t; i--) res.add(m[i][l]); l++; }
}
return res;`,
  },
  {
    number: 48,
    slug: "rotate-image",
    title: "旋转图像",
    difficulty: "中等",
    topic: "矩阵",
    prompt: "给定 n × n 二维矩阵表示一幅图像，请原地将图像顺时针旋转 90 度。",
    approach: "先按主对角线转置矩阵（swap(m[i][j], m[j][i])），再将每一行左右翻转，即等价于顺时针旋转 90°。",
    timeComplexity: "O(n²)",
    spaceComplexity: "O(1)",
    pitfalls: "转置时内层循环 j 从 i + 1 开始，否则会交换两次变回原样。",
    javaSnippet: `int n = matrix.length;
for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++) {
        int t = matrix[i][j]; matrix[i][j] = matrix[j][i]; matrix[j][i] = t;
    }
for (int[] row : matrix)
    for (int l = 0, r = n - 1; l < r; l++, r--) {
        int t = row[l]; row[l] = row[r]; row[r] = t;
    }`,
  },
  {
    number: 240,
    slug: "search-a-2d-matrix-ii",
    title: "搜索二维矩阵 II",
    difficulty: "中等",
    topic: "矩阵",
    prompt: "编写高效算法搜索 m × n 矩阵中的目标值 target：每行从左到右升序，每列从上到下升序。",
    approach: "Z 字形查找：从右上角 (0, n-1) 出发，当前值 > target 则左移排除整列，< target 则下移排除整行。",
    timeComplexity: "O(m + n)",
    spaceComplexity: "O(1)",
    pitfalls: "从左上角或右下角无法做单向排除，必须从右上角或左下角出发。",
    javaSnippet: `int r = 0, c = matrix[0].length - 1;
while (r < matrix.length && c >= 0) {
    if (matrix[r][c] == target) return true;
    if (matrix[r][c] > target) c--; else r++;
}
return false;`,
  },

  // ==================== 7. 链表 (14) ====================
  {
    number: 160,
    slug: "intersection-of-two-linked-lists",
    title: "相交链表",
    difficulty: "简单",
    topic: "链表",
    prompt: "给定两个单链表头节点 headA 和 headB，找出并返回两链表相交的起始节点；不相交返回 null。",
    approach: "双指针走完自己再走对方链表（a+c+b == b+c+a），若相交必在交点相遇，不相交则同时到达 null。",
    timeComplexity: "O(m + n)",
    spaceComplexity: "O(1)",
    pitfalls: "判断条件必须是 p == null 时切换到另一链头，不能判断 p.next == null，否则不相交时会死循环。",
    javaSnippet: `ListNode a = headA, b = headB;
while (a != b) {
    a = (a == null) ? headB : a.next;
    b = (b == null) ? headA : b.next;
}
return a;`,
  },
  {
    number: 206,
    slug: "reverse-linked-list",
    title: "反转链表",
    difficulty: "简单",
    topic: "链表",
    prompt: "给定单链表的头节点 head，请反转链表并返回反转后的链表头节点。",
    approach: "迭代三指针 prev/cur/next：暂存 cur.next，令 cur.next = prev，随后 prev 与 cur 同步前进。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "递归写法空间为 O(n)，面试需同时能写出迭代 O(1) 版本。",
    javaSnippet: `ListNode prev = null, cur = head;
while (cur != null) {
    ListNode next = cur.next;
    cur.next = prev;
    prev = cur;
    cur = next;
}
return prev;`,
  },
  {
    number: 234,
    slug: "palindrome-linked-list",
    title: "回文链表",
    difficulty: "简单",
    topic: "链表",
    prompt: "给定单链表头节点 head，判断该链表是否为回文链表，要求 O(n) 时间与 O(1) 空间。",
    approach: "快慢指针找中点 → 原地反转后半段链表 → 前后双指针逐一比对（工程实践建议比对完恢复原链表）。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "奇数节点时中点归前半段或后半段不影响，只需以反转后的后半段 p2 != null 作为比对终止条件。",
    javaSnippet: `ListNode slow = head, fast = head;
while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }
ListNode p2 = reverse(slow), p1 = head;
while (p2 != null) {
    if (p1.val != p2.val) return false;
    p1 = p1.next; p2 = p2.next;
}
return true;`,
  },
  {
    number: 141,
    slug: "linked-list-cycle",
    title: "环形链表",
    difficulty: "简单",
    topic: "链表",
    prompt: "给定链表头节点 head，判断链表中是否存在环。",
    approach: "Floyd 龟兔赛跑快慢指针：slow 走 1 步、fast 走 2 步，若存在环两者必在环内相遇。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "循环条件需同时检查 fast != null && fast.next != null。",
    javaSnippet: `ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next; fast = fast.next.next;
    if (slow == fast) return true;
}
return false;`,
  },
  {
    number: 142,
    slug: "linked-list-cycle-ii",
    title: "环形链表 II",
    difficulty: "中等",
    topic: "链表",
    prompt: "给定链表头节点 head，返回链表开始入环的第一个节点；无环则返回 null。",
    approach: "快慢指针相遇后，令一指针回到 head，与 slow 同步每次走 1 步，再次相遇处即为入环点（数学推导 a = c + (k-1)L）。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "必须确保 slow 和 fast 都从 head 出发，推导公式才严格成立。",
    javaSnippet: `ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next; fast = fast.next.next;
    if (slow == fast) {
        ListNode p = head;
        while (p != slow) { p = p.next; slow = slow.next; }
        return p;
    }
}
return null;`,
  },
  {
    number: 21,
    slug: "merge-two-sorted-lists",
    title: "合并两个有序链表",
    difficulty: "简单",
    topic: "链表",
    prompt: "将两个升序链表合并为一个新的升序链表并返回。",
    approach: "哑节点 dummy + 尾指针 tail，每次挑较小节点挂到 tail 后，最后直接接上剩余非空链表。",
    timeComplexity: "O(m + n)",
    spaceComplexity: "O(1)",
    pitfalls: "使用 dummy 节点可省去首节点特判逻辑。",
    javaSnippet: `ListNode dummy = new ListNode(0), tail = dummy;
while (l1 != null && l2 != null) {
    if (l1.val <= l2.val) { tail.next = l1; l1 = l1.next; }
    else { tail.next = l2; l2 = l2.next; }
    tail = tail.next;
}
tail.next = (l1 != null) ? l1 : l2;
return dummy.next;`,
  },
  {
    number: 2,
    slug: "add-two-numbers",
    title: "两数相加",
    difficulty: "中等",
    topic: "链表",
    prompt: "两个非空逆序链表分别表示两个非负整数，将两数相加并以相同逆序链表形式返回结果。",
    approach: "模拟竖式加法，维护进位 carry，只要 l1 != null || l2 != null || carry > 0 就继续创建新节点。",
    timeComplexity: "O(max(m, n))",
    spaceComplexity: "O(1)",
    pitfalls: "别忘了最高位最后可能仍残留 carry = 1。",
    javaSnippet: `ListNode dummy = new ListNode(0), cur = dummy;
int carry = 0;
while (l1 != null || l2 != null || carry > 0) {
    int sum = carry + (l1 != null ? l1.val : 0) + (l2 != null ? l2.val : 0);
    cur.next = new ListNode(sum % 10);
    cur = cur.next; carry = sum / 10;
    if (l1 != null) l1 = l1.next;
    if (l2 != null) l2 = l2.next;
}
return dummy.next;`,
  },
  {
    number: 19,
    slug: "remove-nth-node-from-end-of-list",
    title: "删除链表的倒数第 N 个结点",
    difficulty: "中等",
    topic: "链表",
    prompt: "给你一个链表，删除链表的倒数第 n 个结点，并且返回链表的头结点（尝试一趟扫描）。",
    approach: "哑节点 dummy + 快慢指针：fast 先走 n 步，随后 fast 与 slow 同步走到 fast.next == null，此时 slow 正好在待删节点前驱。",
    timeComplexity: "O(L)",
    spaceComplexity: "O(1)",
    pitfalls: "引入 dummy 节点能自然处理删除头节点的边界情况。",
    javaSnippet: `ListNode dummy = new ListNode(0, head), slow = dummy, fast = dummy;
for (int i = 0; i < n; i++) fast = fast.next;
while (fast.next != null) { slow = slow.next; fast = fast.next; }
slow.next = slow.next.next;
return dummy.next;`,
  },
  {
    number: 24,
    slug: "swap-nodes-in-pairs",
    title: "两两交换链表中的节点",
    difficulty: "中等",
    topic: "链表",
    prompt: "给你一个链表，两两交换其中相邻的节点，并返回交换后链表的头节点（不能只修改节点值）。",
    approach: "哑节点 dummy + cur 指向待交换对的前驱，依次重连 cur.next -> b -> a -> nextPair，然后 cur 移至 a。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "画图确认 3 条指针修改顺序，防止断链。",
    javaSnippet: `ListNode dummy = new ListNode(0, head), cur = dummy;
while (cur.next != null && cur.next.next != null) {
    ListNode a = cur.next, b = a.next;
    cur.next = b; a.next = b.next; b.next = a;
    cur = a;
}
return dummy.next;`,
  },
  {
    number: 25,
    slug: "reverse-nodes-in-k-group",
    title: "K 个一组翻转链表",
    difficulty: "困难",
    topic: "链表",
    prompt: "给你链表头节点 head，每 k 个节点一组进行翻转，不足 k 个的末尾节点保持原顺序。",
    approach: "分组迭代：每次从 pre 向后探测 k 步找到组尾 tail；若不足 k 直接结束；否则记录 nxt = tail.next，局部反转 [start, tail] 后重新接回 pre 与 nxt。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "翻转后原 start 成为新组尾，下一轮 pre 应更新为 start。",
    javaSnippet: `ListNode dummy = new ListNode(0, head), pre = dummy;
while (true) {
    ListNode tail = pre;
    for (int i = 0; i < k; i++) { tail = tail.next; if (tail == null) return dummy.next; }
    ListNode start = pre.next, nxt = tail.next;
    reverseRange(start, nxt);
    pre.next = tail; start.next = nxt; pre = start;
}`,
  },
  {
    number: 138,
    slug: "copy-list-with-random-pointer",
    title: "随机链表的复制",
    difficulty: "中等",
    topic: "链表",
    prompt: "深拷贝一个每个节点额外包含 random 随机指针的链表。",
    approach: "方法一用 HashMap<Node, Node> 映射原节点到拷贝节点；方法二三步原地拆链（交错插入拷贝节点→赋 random→拆分），O(1) 额外空间。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n) / O(1)",
    pitfalls: "原地拆链法拆分时必须恢复原链表的 next 指针。",
    javaSnippet: `Map<Node, Node> map = new HashMap<>();
for (Node cur = head; cur != null; cur = cur.next) map.put(cur, new Node(cur.val));
for (Node cur = head; cur != null; cur = cur.next) {
    map.get(cur).next = map.get(cur.next);
    map.get(cur).random = map.get(cur.random);
}
return map.get(head);`,
  },
  {
    number: 148,
    slug: "sort-list",
    title: "排序链表",
    difficulty: "中等",
    topic: "链表",
    prompt: "给定链表头结点 head，请将其按升序排列并返回，要求 O(n log n) 时间复杂度。",
    approach: "归并排序：快慢指针找中点断链 → 递归排序左右两半 → 合并两个有序链表（进阶可写自底向上 O(1) 空间归并）。",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(log n)",
    pitfalls: "快指针初始化为 head.next，防止仅剩 2 个节点时无法均分造成无限递归。",
    javaSnippet: `if (head == null || head.next == null) return head;
ListNode slow = head, fast = head.next;
while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }
ListNode mid = slow.next; slow.next = null;
return merge(sortList(head), sortList(mid));`,
  },
  {
    number: 23,
    slug: "merge-k-sorted-lists",
    title: "合并 K 个升序链表",
    difficulty: "困难",
    topic: "链表",
    prompt: "给你一个链表数组，每个链表均已按升序排列，请将所有链表合并到一个升序链表中。",
    approach: "使用大小为 k 的小顶堆 PriorityQueue 维护各链表当前头节点，每次弹出最小节点并将其 next 入堆；或分治两两合并。",
    timeComplexity: "O(N log k)",
    spaceComplexity: "O(k)",
    pitfalls: "入堆前务必过滤掉 null 链表头节点，避免 PriorityQueue 抛 NullPointerException。",
    javaSnippet: `PriorityQueue<ListNode> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a.val));
for (ListNode node : lists) if (node != null) pq.offer(node);
ListNode dummy = new ListNode(0), tail = dummy;
while (!pq.isEmpty()) {
    ListNode cur = pq.poll(); tail.next = cur; tail = cur;
    if (cur.next != null) pq.offer(cur.next);
}
return dummy.next;`,
  },
  {
    number: 146,
    slug: "lru-cache",
    title: "LRU 缓存",
    difficulty: "中等",
    topic: "链表",
    prompt: "设计并实现一个满足最近最少使用（LRU）缓存约束的数据结构，要求 get 和 put 均以 O(1) 运行。",
    approach: "HashMap<Integer, Node> + 自定义双向链表（带哑头尾节点）。每次访问/更新将节点移至链表头；超容量时淘汰链表尾并从 Map 删除。",
    timeComplexity: "O(1)",
    spaceComplexity: "O(capacity)",
    pitfalls: "节点中必须同时存储 key 和 val，淘汰尾节点时才能根据 tail.key 从 HashMap 中同步删除。",
    javaSnippet: `// 核心：Node 含 key/val/prev/next，get 命中后 moveToHead(node)
// put 更新已存在节点并 moveToHead；新增则 addToHead，若 size > cap 则删 tail.prev 并 map.remove(removed.key)`,
  },

  // ==================== 8. 二叉树 (15) ====================
  {
    number: 94,
    slug: "binary-tree-inorder-traversal",
    title: "二叉树的中序遍历",
    difficulty: "简单",
    topic: "二叉树",
    prompt: "给定一个二叉树的根节点 root，返回它的中序遍历结果（左→根→右）。",
    approach: "迭代栈模拟：一路向左压栈，触底后弹栈访问节点并转向右子树。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    pitfalls: "BST 的中序遍历严格单调递增，是很多树题的核心性质。",
    javaSnippet: `List<Integer> res = new ArrayList<>();
Deque<TreeNode> st = new ArrayDeque<>();
TreeNode cur = root;
while (cur != null || !st.isEmpty()) {
    while (cur != null) { st.push(cur); cur = cur.left; }
    cur = st.pop(); res.add(cur.val); cur = cur.right;
}
return res;`,
  },
  {
    number: 104,
    slug: "maximum-depth-of-binary-tree",
    title: "二叉树的最大深度",
    difficulty: "简单",
    topic: "二叉树",
    prompt: "给定一个二叉树 root，返回其最大深度（根节点到最远叶子节点的最长路径上的节点数）。",
    approach: "后序 DFS：空节点返回 0，否则返回 max(maxDepth(left), maxDepth(right)) + 1。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(h)",
    pitfalls: "树退化为链表时递归栈深度最坏为 O(n)。",
    javaSnippet: `if (root == null) return 0;
return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));`,
  },
  {
    number: 226,
    slug: "invert-binary-tree",
    title: "翻转二叉树",
    difficulty: "简单",
    topic: "二叉树",
    prompt: "给你一棵二叉树的根节点 root，翻转这棵二叉树（镜像交换左右子树）并返回根节点。",
    approach: "前序或后序递归交换每个节点的 left 和 right 子节点即可。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(h)",
    pitfalls: "若用中序遍历翻转，交换后原左子树变到右侧会被重复翻转两次导致失败。",
    javaSnippet: `if (root == null) return null;
TreeNode left = invertTree(root.left);
TreeNode right = invertTree(root.right);
root.left = right; root.right = left;
return root;`,
  },
  {
    number: 101,
    slug: "symmetric-tree",
    title: "对称二叉树",
    difficulty: "简单",
    topic: "二叉树",
    prompt: "给定二叉树根节点 root，检查它是否轴对称。",
    approach: "双指针递归 check(p, q)：比较 p.val == q.val，并递归核验 (p.left, q.right) 与 (p.right, q.left)。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(h)",
    pitfalls: "先判两者全空返回 true，再判单空或值不等返回 false。",
    javaSnippet: `boolean check(TreeNode p, TreeNode q) {
    if (p == null && q == null) return true;
    if (p == null || q == null || p.val != q.val) return false;
    return check(p.left, q.right) && check(p.right, q.left);
}`,
  },
  {
    number: 543,
    slug: "diameter-of-binary-tree",
    title: "二叉树的直径",
    difficulty: "简单",
    topic: "二叉树",
    prompt: "给定二叉树，计算它的直径长度（任意两节点间最长路径的边数，不一定经过根节点）。",
    approach: "后序 DFS 求子树深度，在每个节点处用 L + R 更新全局最大直径，并返回 1 + max(L, R) 给父节点。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(h)",
    pitfalls: "直径是「边数」不是「节点数」，所以更新公式是 L + R 而非 L + R + 1。",
    javaSnippet: `int dfs(TreeNode node) {
    if (node == null) return 0;
    int l = dfs(node.left), r = dfs(node.right);
    maxDia = Math.max(maxDia, l + r);
    return Math.max(l, r) + 1;
}`,
  },
  {
    number: 102,
    slug: "binary-tree-level-order-traversal",
    title: "二叉树的层序遍历",
    difficulty: "中等",
    topic: "二叉树",
    prompt: "给定二叉树根节点 root，返回其节点值的逐层从左到右层序遍历二维列表。",
    approach: "BFS 队列：每轮开始先锁存 size = q.size()，内层循环弹出 size 个节点组成当前层并把子节点入队。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    pitfalls: "循环前必须用局部变量固定当前层节点数 size，不能在 for 条件里动态调用 q.size()。",
    javaSnippet: `List<List<Integer>> res = new ArrayList<>();
if (root == null) return res;
Queue<TreeNode> q = new ArrayDeque<>(); q.offer(root);
while (!q.isEmpty()) {
    int sz = q.size(); List<Integer> lv = new ArrayList<>(sz);
    for (int i = 0; i < sz; i++) {
        TreeNode u = q.poll(); lv.add(u.val);
        if (u.left != null) q.offer(u.left);
        if (u.right != null) q.offer(u.right);
    }
    res.add(lv);
}
return res;`,
  },
  {
    number: 108,
    slug: "convert-sorted-array-to-binary-search-tree",
    title: "将有序数组转换为二叉搜索树",
    difficulty: "简单",
    topic: "二叉树",
    prompt: "给定升序整数数组 nums，将其转换为一棵高度平衡的二叉搜索树（BST）。",
    approach: "分治递归：始终选取区间中点 mid = l + (r - l) / 2 作为当前根节点，左右区间分别构建左右子树。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(log n)",
    pitfalls: "区间边界统一左闭右闭 [l, r]，当 l > r 时返回 null。",
    javaSnippet: `TreeNode build(int[] nums, int l, int r) {
    if (l > r) return null;
    int m = l + ((r - l) >> 1);
    return new TreeNode(nums[m], build(nums, l, m - 1), build(nums, m + 1, r));
}`,
  },
  {
    number: 98,
    slug: "validate-binary-search-tree",
    title: "验证二叉搜索树",
    difficulty: "中等",
    topic: "二叉树",
    prompt: "给你一个二叉树的根节点 root，判断其是否是一个有效的二叉搜索树。",
    approach: "上下界递归传递 (Long.MIN_VALUE, Long.MAX_VALUE)，或中序遍历校验当前值严格大于 prev。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(h)",
    pitfalls: "节点值可能等于 Integer.MIN_VALUE / MAX_VALUE，上下界必须用 long 类型！",
    javaSnippet: `boolean valid(TreeNode node, long lo, long hi) {
    if (node == null) return true;
    if (node.val <= lo || node.val >= hi) return false;
    return valid(node.left, lo, node.val) && valid(node.right, node.val, hi);
}`,
  },
  {
    number: 230,
    slug: "kth-smallest-element-in-a-bst",
    title: "二叉搜索树中第 K 小的元素",
    difficulty: "中等",
    topic: "二叉树",
    prompt: "给定二叉搜索树根节点 root 和整数 k，查找其中第 k 小的元素（从 1 开始计数）。",
    approach: "迭代中序遍历：每弹栈访问一个节点将 k 减 1，当 k == 0 时直接提前返回该节点值，无需遍历整棵树。",
    timeComplexity: "O(h + k)",
    spaceComplexity: "O(h)",
    pitfalls: "进阶追问：若频繁增删与查询第 k 小，需在节点内维护子树大小 size 字段（平衡树思想）。",
    javaSnippet: `Deque<TreeNode> st = new ArrayDeque<>();
while (root != null || !st.isEmpty()) {
    while (root != null) { st.push(root); root = root.left; }
    root = st.pop();
    if (--k == 0) return root.val;
    root = root.right;
}
return -1;`,
  },
  {
    number: 199,
    slug: "binary-tree-right-side-view",
    title: "二叉树的右视图",
    difficulty: "中等",
    topic: "二叉树",
    prompt: "给定二叉树根节点 root，想象自己站在它的右侧，按照从顶部到底部的顺序返回从右侧看到的节点值。",
    approach: "层序遍历取每层最后一个节点；或「根→右→左」DFS，每当 depth == res.size() 时记录该层最先到达的最右节点。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(h)",
    pitfalls: "不能只沿着 root.right 一路走，因为左侧子树可能比右侧更深而露出来。",
    javaSnippet: `void dfs(TreeNode node, int depth, List<Integer> res) {
    if (node == null) return;
    if (depth == res.size()) res.add(node.val);
    dfs(node.right, depth + 1, res);
    dfs(node.left, depth + 1, res);
}`,
  },
  {
    number: 114,
    slug: "flatten-binary-tree-to-linked-list",
    title: "二叉树展开为链表",
    difficulty: "中等",
    topic: "二叉树",
    prompt: "给定二叉树根节点 root，请原地将其按前序遍历顺序展开为单链表（right 指向下一节点，left 置 null）。",
    approach: "Morris 思想 O(1) 空间：若 cur.left 非空，找到左子树最右节点 pre，令 pre.right = cur.right，再把左子树挂到 cur.right 并清空 cur.left。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "若用反向后序递归（右→左→根 + prev 指针）也十分简洁，但空间为 O(h)。",
    javaSnippet: `TreeNode cur = root;
while (cur != null) {
    if (cur.left != null) {
        TreeNode pre = cur.left;
        while (pre.right != null) pre = pre.right;
        pre.right = cur.right; cur.right = cur.left; cur.left = null;
    }
    cur = cur.right;
}`,
  },
  {
    number: 105,
    slug: "construct-binary-tree-from-preorder-and-inorder-traversal",
    title: "从前序与中序遍历序列构造二叉树",
    difficulty: "中等",
    topic: "二叉树",
    prompt: "给定二叉树的前序遍历 preorder 和中序遍历 inorder（无重复元素），构造并返回该二叉树。",
    approach: "先用 HashMap 缓存中序值到下标的映射；前序首元素即根，在中序中切分出左子树长度 leftSize，递归构造左右子树。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    pitfalls: "递归传下标区间 [pl, pr] 与 [il, ir]，避免 Arrays.copyOfRange 带来 O(n²) 额外拷贝。",
    javaSnippet: `TreeNode build(int[] pre, int pl, int pr, int il) {
    if (pl > pr) return null;
    int rootVal = pre[pl], idx = inMap.get(rootVal), leftSz = idx - il;
    TreeNode root = new TreeNode(rootVal);
    root.left = build(pre, pl + 1, pl + leftSz, il);
    root.right = build(pre, pl + leftSz + 1, pr, idx + 1);
    return root;
}`,
  },
  {
    number: 437,
    slug: "path-sum-iii",
    title: "路径总和 III",
    difficulty: "中等",
    topic: "二叉树",
    prompt: "给定二叉树根节点和整数 targetSum，求路径和等于 targetSum 的向下路径总数（不要求起止于根或叶）。",
    approach: "树上前缀和 + 回溯：HashMap<Long, Integer> 记录当前根到节点路径的前缀和频次，进入节点累加、回溯退出时减 1。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    pitfalls: "节点值可达 10⁹，累加前缀和必须使用 long 防止 int 溢出；退出子树必须恢复现场！",
    javaSnippet: `int dfs(TreeNode node, long curSum, int target, Map<Long, Integer> map) {
    if (node == null) return 0;
    curSum += node.val;
    int res = map.getOrDefault(curSum - target, 0);
    map.merge(curSum, 1, Integer::sum);
    res += dfs(node.left, curSum, target, map) + dfs(node.right, curSum, target, map);
    map.merge(curSum, -1, Integer::sum);
    return res;
}`,
  },
  {
    number: 236,
    slug: "lowest-common-ancestor-of-a-binary-tree",
    title: "二叉树的最近公共祖先",
    difficulty: "中等",
    topic: "二叉树",
    prompt: "给定一棵二叉树和其中两个节点 p 和 q，找到该树中两个指定节点的最近公共祖先（LCA）。",
    approach: "后序递归：若 root 为空或等于 p/q 直接返回 root；若左右子树返回值均非空则 root 为 LCA，否则返回非空一侧。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(h)",
    pitfalls: "该模板前提是 p、q 一定存在于树中；若面试追问「节点可能不在树中」，需额外统计找到的节点数。",
    javaSnippet: `if (root == null || root == p || root == q) return root;
TreeNode l = lowestCommonAncestor(root.left, p, q);
TreeNode r = lowestCommonAncestor(root.right, p, q);
if (l != null && r != null) return root;
return l != null ? l : r;`,
  },
  {
    number: 124,
    slug: "binary-tree-maximum-path-sum",
    title: "二叉树中的最大路径和",
    difficulty: "困难",
    topic: "二叉树",
    prompt: "给定二叉树根节点，找出任意节点到任意节点路径的最大节点值之和（路径至少包含一个节点）。",
    approach: "后序 DFS 计算单边最大贡献 gain = max(0, dfs(child))；在每个节点处尝试以当前节点为拐点更新 ans = max(ans, val + lGain + rGain)，向上仅返回 val + max(lGain, rGain)。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(h)",
    pitfalls: "ans 必须初始化为 Integer.MIN_VALUE（处理全负节点树）；向上返回只能选左或右单支。",
    javaSnippet: `int dfs(TreeNode node) {
    if (node == null) return 0;
    int l = Math.max(0, dfs(node.left)), r = Math.max(0, dfs(node.right));
    ans = Math.max(ans, node.val + l + r);
    return node.val + Math.max(l, r);
}`,
  },

  // ==================== 9. 图论 (4) ====================
  {
    number: 200,
    slug: "number-of-islands",
    title: "岛屿数量",
    difficulty: "中等",
    topic: "图论",
    prompt: "给定由 '1'（陆地）和 '0'（水）组成的二维网格，计算岛屿数量（上下左右相邻陆地连通）。",
    approach: "遍历网格，每遇到一个 '1' 计数加 1，并用 DFS/BFS 将该连通块全部淹没标记为 '0'。",
    timeComplexity: "O(mn)",
    spaceComplexity: "O(mn)",
    pitfalls: "BFS 写法必须在「入队时」立刻置 '0'，若在出队时才标记会导致大量重复入队 TLE。",
    javaSnippet: `void dfs(char[][] g, int r, int c) {
    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != '1') return;
    g[r][c] = '0';
    dfs(g, r + 1, c); dfs(g, r - 1, c); dfs(g, r, c + 1); dfs(g, r, c - 1);
}`,
  },
  {
    number: 994,
    slug: "rotting-oranges",
    title: "腐烂的橘子",
    difficulty: "中等",
    topic: "图论",
    prompt: "网格中 0 为空、1 为新鲜橘子、2 为腐烂橘子，每分钟腐烂橘子会感染四邻域新鲜橘子，求全腐烂最少分钟数（不可达返回 -1）。",
    approach: "多源 BFS：初始把所有腐烂橘子同时入队并统计新鲜橘子数 fresh，按层向外扩散并递减 fresh，最终若 fresh == 0 返回层数。",
    timeComplexity: "O(mn)",
    spaceComplexity: "O(mn)",
    pitfalls: "循环条件写 while (!q.isEmpty() && fresh > 0)，避免最后一轮无感染还多加 1 分钟。",
    javaSnippet: `while (!q.isEmpty() && fresh > 0) {
    minutes++;
    for (int sz = q.size(); sz > 0; sz--) {
        int[] p = q.poll();
        for (int[] d : DIRS) {
            int nr = p[0] + d[0], nc = p[1] + d[1];
            if (nr >= 0 && nc >= 0 && nr < m && nc < n && grid[nr][nc] == 1) {
                grid[nr][nc] = 2; fresh--; q.offer(new int[]{nr, nc});
            }
        }
    }
}`,
  },
  {
    number: 207,
    slug: "course-schedule",
    title: "课程表",
    difficulty: "中等",
    topic: "图论",
    prompt: "共 numCourses 门课和若干先修关系 [a, b]（学 a 前需先学 b），判断是否能完成所有课程学习。",
    approach: "有向图判环（Kahn 拓扑排序）：建邻接表与入度数组，所有入度 0 节点入队 BFS，出队删边减入度，最终出队数等于 numCourses 即无环。",
    timeComplexity: "O(V + E)",
    spaceComplexity: "O(V + E)",
    pitfalls: "注意边方向是 pre[1] -> pre[0]，且入度增加的是 pre[0]。",
    javaSnippet: `Queue<Integer> q = new ArrayDeque<>();
for (int i = 0; i < n; i++) if (indeg[i] == 0) q.offer(i);
int visited = 0;
while (!q.isEmpty()) {
    int u = q.poll(); visited++;
    for (int v : graph.get(u)) if (--indeg[v] == 0) q.offer(v);
}
return visited == n;`,
  },
  {
    number: 208,
    slug: "implement-trie-prefix-tree",
    title: "实现 Trie (前缀树)",
    difficulty: "中等",
    topic: "图论",
    prompt: "实现前缀树 Trie，支持 insert(word)、search(word) 和 startsWith(prefix) 三个方法。",
    approach: "每个 TrieNode 持有一个长度 26 的 children 数组和 isEnd 布尔标记，按字符下标逐层下探或新建节点。",
    timeComplexity: "O(|S|)",
    spaceComplexity: "O(Σ·|S|)",
    pitfalls: "search 与 startsWith 可共用私有辅助方法 findNode(prefix)，search 额外校验 node.isEnd。",
    javaSnippet: `private TrieNode find(String s) {
    TrieNode cur = root;
    for (char c : s.toCharArray()) {
        int idx = c - 'a';
        if (cur.children[idx] == null) return null;
        cur = cur.children[idx];
    }
    return cur;
}`,
  },

  // ==================== 10. 回溯 (8) ====================
  {
    number: 46,
    slug: "permutations",
    title: "全排列",
    difficulty: "中等",
    topic: "回溯",
    prompt: "给定不含重复数字的数组 nums，返回其所有可能的全排列。",
    approach: "回溯 + boolean[] used 数组记录已选元素，路径长度达到 n 时拷贝加入结果集，返回前撤销选择。",
    timeComplexity: "O(n · n!)",
    spaceComplexity: "O(n)",
    pitfalls: "加入结果时必须 new ArrayList<>(path) 浅拷贝，不能直接加入 path 引用。",
    javaSnippet: `if (path.size() == nums.length) { res.add(new ArrayList<>(path)); return; }
for (int i = 0; i < nums.length; i++) {
    if (used[i]) continue;
    used[i] = true; path.add(nums[i]);
    dfs(nums, used, path, res);
    path.remove(path.size() - 1); used[i] = false;
}`,
  },
  {
    number: 78,
    slug: "subsets",
    title: "子集",
    difficulty: "中等",
    topic: "回溯",
    prompt: "给你一个不含重复元素的整数数组 nums，返回该数组所有可能的子集（幂集）。",
    approach: "回溯带 start 索引，进入递归节点即收集当前 path，循环从 i = start 枚举下一元素避免重复组合。",
    timeComplexity: "O(n · 2ⁿ)",
    spaceComplexity: "O(n)",
    pitfalls: "子集题在每个递归节点都要收集答案，而不仅是叶子节点。",
    javaSnippet: `void dfs(int[] nums, int start, List<Integer> path, List<List<Integer>> res) {
    res.add(new ArrayList<>(path));
    for (int i = start; i < nums.length; i++) {
        path.add(nums[i]); dfs(nums, i + 1, path, res); path.remove(path.size() - 1);
    }
}`,
  },
  {
    number: 17,
    slug: "letter-combinations-of-a-phone-number",
    title: "电话号码的字母组合",
    difficulty: "中等",
    topic: "回溯",
    prompt: "给定仅包含数字 2-9 的字符串，返回所有它能表示的九宫格字母组合。",
    approach: "映射表 String[] MAP，按位置 idx 逐位回溯拼接 StringBuilder，idx == digits.length() 时收集结果。",
    timeComplexity: "O(3ᵐ · 4ⁿ)",
    spaceComplexity: "O(m + n)",
    pitfalls: "输入为空字符串 \"\" 时要直接返回空列表 [] 而非 [\"\"]。",
    javaSnippet: `if (idx == digits.length()) { res.add(sb.toString()); return; }
for (char c : MAP[digits.charAt(idx) - '0'].toCharArray()) {
    sb.append(c); dfs(digits, idx + 1, sb, res); sb.deleteCharAt(sb.length() - 1);
}`,
  },
  {
    number: 39,
    slug: "combination-sum",
    title: "组合总和",
    difficulty: "中等",
    topic: "回溯",
    prompt: "给定无重复正整数数组 candidates 和目标值 target，找出所有和为 target 的组合（同一数字可无限次重复选用）。",
    approach: "先排序便于剪枝；回溯传 start 且下一层仍传 i（允许重复选当前数，禁止回头选前面数去重），remain < candidates[i] 时 break。",
    timeComplexity: "O(S)",
    spaceComplexity: "O(target)",
    pitfalls: "排序后遇到 candidates[i] > remain 即可直接 break 剪枝，效率提升显著。",
    javaSnippet: `if (remain == 0) { res.add(new ArrayList<>(path)); return; }
for (int i = start; i < cands.length && cands[i] <= remain; i++) {
    path.add(cands[i]); dfs(cands, i, remain - cands[i], path, res); path.remove(path.size() - 1);
}`,
  },
  {
    number: 22,
    slug: "generate-parentheses",
    title: "括号生成",
    difficulty: "中等",
    topic: "回溯",
    prompt: "数字 n 代表生成括号的对数，设计一个函数生成所有有效括号组合。",
    approach: "回溯维护已放左括号数 open 与右括号数 close：open < n 时可放 '('，close < open 时才可放 ')'。",
    timeComplexity: "O(4ⁿ / √n)",
    spaceComplexity: "O(n)",
    pitfalls: "条件 close < open 天然保证任意前缀右括号不会多于左括号，无需事后合法性校验。",
    javaSnippet: `if (sb.length() == 2 * n) { res.add(sb.toString()); return; }
if (open < n) { sb.append('('); dfs(n, open + 1, close, sb, res); sb.deleteCharAt(sb.length() - 1); }
if (close < open) { sb.append(')'); dfs(n, open, close + 1, sb, res); sb.deleteCharAt(sb.length() - 1); }`,
  },
  {
    number: 79,
    slug: "word-search",
    title: "单词搜索",
    difficulty: "中等",
    topic: "回溯",
    prompt: "给定 m × n 字符网格 board 和字符串 word，判断单词是否存在于网格相邻单元格路径中（同一格不可重复用）。",
    approach: "以每个匹配首字母的格子为起点 DFS 四方向匹配，进入时原地修改 board[r][c] = '#' 标记已访问，回溯时还原。",
    timeComplexity: "O(mn · 3ᴸ)",
    spaceComplexity: "O(L)",
    pitfalls: "无论四方向搜索是否成功，返回前都必须恢复 board[r][c] 原字符。",
    javaSnippet: `char tmp = board[r][c]; board[r][c] = '#';
boolean ok = dfs(board, word, r + 1, c, k + 1) || dfs(board, word, r - 1, c, k + 1)
          || dfs(board, word, r, c + 1, k + 1) || dfs(board, word, r, c - 1, k + 1);
board[r][c] = tmp;
return ok;`,
  },
  {
    number: 131,
    slug: "palindrome-partitioning",
    title: "分割回文串",
    difficulty: "中等",
    topic: "回溯",
    prompt: "给定字符串 s，将 s 分割成若干子串使每个子串都是回文串，返回所有可能的分割方案。",
    approach: "DP 预处理 isPal[i][j] 标记任意区间是否为回文，再用回溯从 start 向右枚举切分点 end。",
    timeComplexity: "O(n · 2ⁿ)",
    spaceComplexity: "O(n²)",
    pitfalls: "预处理 isPal[i][j] 要按长度或倒序 i 遍历，确保 isPal[i+1][j-1] 已算好。",
    javaSnippet: `if (start == s.length()) { res.add(new ArrayList<>(path)); return; }
for (int end = start; end < s.length(); end++) {
    if (isPal[start][end]) {
        path.add(s.substring(start, end + 1));
        dfs(s, end + 1, isPal, path, res);
        path.remove(path.size() - 1);
    }
}`,
  },
  {
    number: 51,
    slug: "n-queens",
    title: "N 皇后",
    difficulty: "困难",
    topic: "回溯",
    prompt: "将 n 个皇后放置在 n × n 棋盘上使彼此不能攻击（同行/同列/同斜线），返回所有合法棋盘方案。",
    approach: "按行放置，使用三个布尔数组（或位掩码）O(1) 判冲：列 col[c]、主对角线 d1[r-c+n]、副对角线 d2[r+c]。",
    timeComplexity: "O(n!)",
    spaceComplexity: "O(n)",
    pitfalls: "主对角线下标 r - c 可能为负，务必加偏移量 n。",
    javaSnippet: `for (int c = 0; c < n; c++) {
    if (col[c] || d1[r - c + n] || d2[r + c]) continue;
    col[c] = d1[r - c + n] = d2[r + c] = true; queens[r] = c;
    dfs(r + 1, n);
    col[c] = d1[r - c + n] = d2[r + c] = false;
}`,
  },

  // ==================== 11. 二分查找 (6) ====================
  {
    number: 35,
    slug: "search-insert-position",
    title: "搜索插入位置",
    difficulty: "简单",
    topic: "二分查找",
    prompt: "给定无重复排序数组 nums 和目标值 target，找到目标返回索引，不存在则返回其按序应插入的位置（O(log n)）。",
    approach: "标准 lower_bound 二分查找第一个 >= target 的位置：区间 [l, r) 初始 [0, n)，mid < target 则 l = mid + 1，否则 r = mid。",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    pitfalls: "掌握统一的左闭右开 lower_bound 模板可秒杀 90% 二分题。",
    javaSnippet: `int l = 0, r = nums.length;
while (l < r) {
    int m = l + ((r - l) >> 1);
    if (nums[m] < target) l = m + 1; else r = m;
}
return l;`,
  },
  {
    number: 74,
    slug: "search-a-2d-matrix",
    title: "搜索二维矩阵",
    difficulty: "中等",
    topic: "二分查找",
    prompt: "m × n 矩阵每行递增，且下一行首元素大于上一行尾元素，在 O(log(mn)) 时间内判断 target 是否存在。",
    approach: "把二维矩阵拉直视为长度 m*n 的有序一维数组，下标 mid 对应行 mid / n、列 mid % n，直接一次二分查找。",
    timeComplexity: "O(log(mn))",
    spaceComplexity: "O(1)",
    pitfalls: "行列换算时除数和模数都是列数 n，切忌误写成行数 m。",
    javaSnippet: `int m = matrix.length, n = matrix[0].length, l = 0, r = m * n - 1;
while (l <= r) {
    int mid = l + ((r - l) >> 1), v = matrix[mid / n][mid % n];
    if (v == target) return true;
    if (v < target) l = mid + 1; else r = mid - 1;
}
return false;`,
  },
  {
    number: 34,
    slug: "find-first-and-last-position-of-element-in-sorted-array",
    title: "在排序数组中查找元素的第一个和最后一个位置",
    difficulty: "中等",
    topic: "二分查找",
    prompt: "给定非递减数组 nums 和目标值 target，要求 O(log n) 找出 target 的起止位置；不存在返回 [-1, -1]。",
    approach: "复用两次 lower_bound：起点为 lowerBound(target)，终点为 lowerBound(target + 1) - 1，验证起点合法即可。",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    pitfalls: "注意先判 start == n || nums[start] != target，再返回 [-1, -1]。",
    javaSnippet: `int start = lowerBound(nums, target);
if (start == nums.length || nums[start] != target) return new int[]{-1, -1};
return new int[]{start, lowerBound(nums, target + 1) - 1};`,
  },
  {
    number: 33,
    slug: "search-in-rotated-sorted-array",
    title: "搜索旋转排序数组",
    difficulty: "中等",
    topic: "二分查找",
    prompt: "升序无重复数组在某未知下标旋转后，要求在 O(log n) 时间内搜索 target 的下标。",
    approach: "二分后左右两半必有一侧严格有序：通过 nums[l] <= nums[mid] 判断有序侧，再判断 target 是否落在该有序区间决定收缩方向。",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    pitfalls: "判断左半有序必须用 <=（包含 l == mid 仅剩两元素时的情况）。",
    javaSnippet: `int l = 0, r = nums.length - 1;
while (l <= r) {
    int m = l + ((r - l) >> 1);
    if (nums[m] == target) return m;
    if (nums[l] <= nums[m]) {
        if (nums[l] <= target && target < nums[m]) r = m - 1; else l = m + 1;
    } else {
        if (nums[m] < target && target <= nums[r]) l = m + 1; else r = m - 1;
    }
}
return -1;`,
  },
  {
    number: 153,
    slug: "find-minimum-in-rotated-sorted-array",
    title: "寻找旋转排序数组中的最小值",
    difficulty: "中等",
    topic: "二分查找",
    prompt: "升序无重复数组经过 1~n 次旋转，找出并返回数组中的最小元素（O(log n)）。",
    approach: "始终拿 nums[mid] 与右端点 nums[r] 比较：若 nums[mid] > nums[r]，最小值必在右半 (l = mid + 1)；否则在左半含 mid (r = mid)。",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    pitfalls: "和 nums[r] 比而不是 nums[l]，这样数组未旋转（完全升序）时也能直接收敛到 nums[0]。",
    javaSnippet: `int l = 0, r = nums.length - 1;
while (l < r) {
    int m = l + ((r - l) >> 1);
    if (nums[m] > nums[r]) l = m + 1; else r = m;
}
return nums[l];`,
  },
  {
    number: 4,
    slug: "median-of-two-sorted-arrays",
    title: "寻找两个正序数组的中位数",
    difficulty: "困难",
    topic: "二分查找",
    prompt: "给定大小分别为 m 和 n 的两个正序数组 nums1 和 nums2，找出并返回这两个正序数组的中位数，要求 O(log(m+n))。",
    approach: "在较短数组上二分切分点 i，令 j = (m + n + 1) / 2 - i，寻找满足 A[i-1] <= B[j] 且 B[j-1] <= A[i] 的划分。",
    timeComplexity: "O(log min(m, n))",
    spaceComplexity: "O(1)",
    pitfalls: "确保先交换让 m <= n，防止 j 出现负值越界；边界外元素用 ±Integer.MAX_VALUE 哨兵。",
    javaSnippet: `// 保证 A.length <= B.length，在 [0, m] 上二分 i，j = (m + n + 1) / 2 - i
// 若 aLeft <= bRight && bLeft <= aRight，奇数返 max(aLeft,bLeft)，偶数返均值`,
  },

  // ==================== 12. 栈 (5) ====================
  {
    number: 20,
    slug: "valid-parentheses",
    title: "有效的括号",
    difficulty: "简单",
    topic: "栈",
    prompt: "给定只包含 '()[]{}' 的字符串 s，判断括号是否按正确类型和顺序闭合。",
    approach: "遇左括号时将对应期望的右括号压栈，遇右括号时检查栈非空且栈顶相等，最后栈空即合法。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    pitfalls: "字符串长度为奇数可直接返回 false；最后别忘检查 stack.isEmpty()。",
    javaSnippet: `Deque<Character> st = new ArrayDeque<>();
for (char c : s.toCharArray()) {
    if (c == '(') st.push(')');
    else if (c == '[') st.push(']');
    else if (c == '{') st.push('}');
    else if (st.isEmpty() || st.pop() != c) return false;
}
return st.isEmpty();`,
  },
  {
    number: 155,
    slug: "min-stack",
    title: "最小栈",
    difficulty: "中等",
    topic: "栈",
    prompt: "设计一个支持 push、pop、top，并能在常数时间 O(1) 内检索到最小元素的栈。",
    approach: "辅助同步最小值栈 minStack（或单栈存 [val, curMin] 对），每次压栈同时压入 Math.min(val, minStack.peek())。",
    timeComplexity: "O(1)",
    spaceComplexity: "O(n)",
    pitfalls: "面试进阶常问 O(1) 额外空间做法（栈内保存 val - min 差值，需用 long 防溢出）。",
    javaSnippet: `// push(x): data.push(x); mins.push(mins.isEmpty() ? x : Math.min(x, mins.peek()));
// pop(): data.pop(); mins.pop();  getMin(): return mins.peek();`,
  },
  {
    number: 394,
    slug: "decode-string",
    title: "字符串解码",
    difficulty: "中等",
    topic: "栈",
    prompt: "给定编码字符串如 \"3[a2[c]]\"，按 k[encoded_string] 规则展开嵌套编码并返回解码结果。",
    approach: "双栈（倍数栈 numStack + 前缀字符串栈 strStack）：遇 '[' 暂存当前 k 与 cur 后重置；遇 ']' 弹栈重复拼接。",
    timeComplexity: "O(输出长度)",
    spaceComplexity: "O(输出长度)",
    pitfalls: "数字可能是多位数（如 12[ab]），需用 k = k * 10 + (c - '0') 累积。",
    javaSnippet: `Deque<Integer> nums = new ArrayDeque<>(); Deque<StringBuilder> strs = new ArrayDeque<>();
StringBuilder cur = new StringBuilder(); int k = 0;
for (char c : s.toCharArray()) {
    if (Character.isDigit(c)) k = k * 10 + (c - '0');
    else if (c == '[') { nums.push(k); strs.push(cur); k = 0; cur = new StringBuilder(); }
    else if (c == ']') {
        StringBuilder prev = strs.pop();
        for (int t = nums.pop(); t > 0; t--) prev.append(cur);
        cur = prev;
    } else cur.append(c);
}`,
  },
  {
    number: 739,
    slug: "daily-temperatures",
    title: "每日温度",
    difficulty: "中等",
    topic: "栈",
    prompt: "给定每日气温数组 temperatures，返回数组 answer，表示第 i 天后要等几天才能遇到更高温度（没有则为 0）。",
    approach: "单调递减栈存下标：当当天温度高于栈顶下标温度时，不断弹栈并结算 answer[prev] = i - prev。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    pitfalls: "每个元素最多入栈出栈各一次，总体严格线性 O(n)。",
    javaSnippet: `int[] ans = new int[T.length];
Deque<Integer> st = new ArrayDeque<>();
for (int i = 0; i < T.length; i++) {
    while (!st.isEmpty() && T[i] > T[st.peek()]) {
        int prev = st.pop(); ans[prev] = i - prev;
    }
    st.push(i);
}
return ans;`,
  },
  {
    number: 84,
    slug: "largest-rectangle-in-histogram",
    title: "柱状图中最大的矩形",
    difficulty: "困难",
    topic: "栈",
    prompt: "给定 n 个非负整数表示柱状图中各个柱子高度（宽度为 1），求其中能勾勒出来的最大矩形面积。",
    approach: "单调递增栈：遇到更矮柱子 i 时，弹出栈顶柱子 h，此时其右边界为 i、左边界为新栈顶，宽度为 i - left - 1。首尾补 0 哨兵可省掉边界特判。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    pitfalls: "尾部补高度 0 哨兵可迫使栈内残留柱子全部结算，避免漏算。",
    javaSnippet: `Deque<Integer> st = new ArrayDeque<>(); st.push(-1); int ans = 0;
for (int i = 0; i <= h.length; i++) {
    int cur = (i == h.length) ? 0 : h[i];
    while (st.peek() != -1 && h[st.peek()] >= cur) {
        int height = h[st.pop()];
        ans = Math.max(ans, height * (i - st.peek() - 1));
    }
    st.push(i);
}
return ans;`,
  },

  // ==================== 13. 堆 (3) ====================
  {
    number: 215,
    slug: "kth-largest-element-in-an-array",
    title: "数组中的第 K 个最大元素",
    difficulty: "中等",
    topic: "堆",
    prompt: "给定整数数组 nums 和整数 k，返回数组中第 k 个最大的元素，要求 O(n) 期望时间复杂度。",
    approach: "方法一：三路快排 QuickSelect（随机基准防极端数据退化，平均 O(n)）；方法二：容量 k 的小顶堆 O(n log k)。",
    timeComplexity: "O(n) / O(n log k)",
    spaceComplexity: "O(1) / O(k)",
    pitfalls: "大量重复元素会让普通二路快选退化到 O(n²)，必须用三路划分或随机 pivot！",
    javaSnippet: `PriorityQueue<Integer> pq = new PriorityQueue<>();
for (int x : nums) {
    pq.offer(x);
    if (pq.size() > k) pq.poll();
}
return pq.peek();`,
  },
  {
    number: 347,
    slug: "top-k-frequent-elements",
    title: "前 K 个高频元素",
    difficulty: "中等",
    topic: "堆",
    prompt: "给定整数数组 nums 和整数 k，返回出现频率前 k 高的元素，要求时间复杂度优于 O(n log n)。",
    approach: "HashMap 统计频次后，用「频次桶排序」buckets[freq]（O(n)）或大小 k 的小顶堆（O(n log k)）提取前 k 个。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    pitfalls: "桶排序下标最大可能等于 nums.length（全部元素相同时），桶数组长度应为 n + 1。",
    javaSnippet: `Map<Integer, Integer> freq = new HashMap<>();
for (int x : nums) freq.merge(x, 1, Integer::sum);
PriorityQueue<Integer> pq = new PriorityQueue<>(Comparator.comparingInt(freq::get));
for (int key : freq.keySet()) { pq.offer(key); if (pq.size() > k) pq.poll(); }`,
  },
  {
    number: 295,
    slug: "find-median-from-data-stream",
    title: "数据流的中位数",
    difficulty: "困难",
    topic: "堆",
    prompt: "设计数据结构支持动态 addNum(num) 并 O(1) 返回当前所有元素的中位数 findMedian()。",
    approach: "对顶堆：大顶堆 left 存较小一半，小顶堆 right 存较大一半，维持 left.size() == right.size() 或多 1 个，中位数直接看堆顶。",
    timeComplexity: "O(log n) / O(1)",
    spaceComplexity: "O(n)",
    pitfalls: "不能简单按值比较决定入哪个堆后不管，每次插入需先过另一堆再弹出平衡，保证有序性。",
    javaSnippet: `// addNum(num): 先入 left 再把 left.poll() 入 right；若 right.size() > left.size() 则把 right.poll() 移回 left
// findMedian(): left.size() > right.size() ? left.peek() : (left.peek() + right.peek()) / 2.0`,
  },

  // ==================== 14. 贪心算法 (4) ====================
  {
    number: 121,
    slug: "best-time-to-buy-and-sell-stock",
    title: "买卖股票的最佳时机",
    difficulty: "简单",
    topic: "贪心算法",
    prompt: "给定股票每日价格数组 prices，只允许完成一笔买入和卖出，求最大利润。",
    approach: "一次遍历动态维护历史最低买入价 minPrice，每日计算 prices[i] - minPrice 更新最大利润。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "禁止在买入前卖出，因此要先更新 minPrice 再计算差值。",
    javaSnippet: `int minPrice = Integer.MAX_VALUE, maxProfit = 0;
for (int p : prices) {
    minPrice = Math.min(minPrice, p);
    maxProfit = Math.max(maxProfit, p - minPrice);
}
return maxProfit;`,
  },
  {
    number: 55,
    slug: "jump-game",
    title: "跳跃游戏",
    difficulty: "中等",
    topic: "贪心算法",
    prompt: "非负整数数组 nums 中每个元素代表最大跳跃长度，判断从下标 0 出发能否到达最后一个下标。",
    approach: "维护当前最远可达下标 farthest；若遍历到 i > farthest 说明断档不可达，否则不断更新 farthest = max(farthest, i + nums[i])。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "一旦 farthest >= n - 1 可立即返回 true 提前剪枝。",
    javaSnippet: `int reach = 0;
for (int i = 0; i < nums.length; i++) {
    if (i > reach) return false;
    reach = Math.max(reach, i + nums[i]);
}
return true;`,
  },
  {
    number: 45,
    slug: "jump-game-ii",
    title: "跳跃游戏 II",
    difficulty: "中等",
    topic: "贪心算法",
    prompt: "给定非负整数数组 nums，假设总能到达最后一个位置，返回到达末尾的最少跳跃次数。",
    approach: "按步分层贪心：维护当前步边界 end 与下一步最远可达 farthest，扫描到 i == end 时步数加 1 并令 end = farthest。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "循环只遍历到 nums.length - 2！如果遍历到最后一个下标可能多跳一步。",
    javaSnippet: `int steps = 0, end = 0, farthest = 0;
for (int i = 0; i < nums.length - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i == end) { steps++; end = farthest; }
}
return steps;`,
  },
  {
    number: 763,
    slug: "partition-labels",
    title: "划分字母区间",
    difficulty: "中等",
    topic: "贪心算法",
    prompt: "将字符串 s 划分为尽可能多的片段，同一字母最多出现在一个片段中，返回各片段长度列表。",
    approach: "先预处理每个字母最后出现下标 last[26]；遍历维护当前片段最远右界 end = max(end, last[c])，当 i == end 时切出一刀。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "本质与「合并区间 / 跳跃游戏 II」同源，只需一次预处理 + 一次线性扫描。",
    javaSnippet: `int[] last = new int[26];
for (int i = 0; i < s.length(); i++) last[s.charAt(i) - 'a'] = i;
List<Integer> res = new ArrayList<>();
for (int i = 0, start = 0, end = 0; i < s.length(); i++) {
    end = Math.max(end, last[s.charAt(i) - 'a']);
    if (i == end) { res.add(end - start + 1); start = end + 1; }
}
return res;`,
  },

  // ==================== 15. 动态规划 (10) ====================
  {
    number: 70,
    slug: "climbing-stairs",
    title: "爬楼梯",
    difficulty: "简单",
    topic: "动态规划",
    prompt: "需要爬 n 阶楼梯，每次可爬 1 或 2 阶，问有多少种不同方法爬到楼顶。",
    approach: "斐波那契状态转移 dp[i] = dp[i-1] + dp[i-2]，用两个滚动变量即可 O(1) 空间求解。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "n <= 2 时直接返回 n。",
    javaSnippet: `int a = 1, b = 1;
for (int i = 2; i <= n; i++) { int c = a + b; a = b; b = c; }
return b;`,
  },
  {
    number: 118,
    slug: "pascals-triangle",
    title: "杨辉三角",
    difficulty: "简单",
    topic: "动态规划",
    prompt: "给定非负整数 numRows，生成杨辉三角的前 numRows 行。",
    approach: "第 i 行首尾为 1，其余位置 row[j] = prev[j-1] + prev[j]，逐行构造。",
    timeComplexity: "O(n²)",
    spaceComplexity: "O(1)",
    pitfalls: "索引从 0 开始，第 i 行长度为 i + 1。",
    javaSnippet: `List<List<Integer>> res = new ArrayList<>();
for (int i = 0; i < numRows; i++) {
    List<Integer> row = new ArrayList<>(i + 1);
    for (int j = 0; j <= i; j++)
        row.add(j == 0 || j == i ? 1 : res.get(i - 1).get(j - 1) + res.get(i - 1).get(j));
    res.add(row);
}
return res;`,
  },
  {
    number: 198,
    slug: "house-robber",
    title: "打家劫舍",
    difficulty: "中等",
    topic: "动态规划",
    prompt: "沿街房屋各存一定金额，相邻两间不能同时偷窃，求一晚能偷到的最高金额。",
    approach: "dp[i] = max(dp[i-1], dp[i-2] + nums[i])，滚动两变量 prev2 / prev1 压缩到 O(1) 空间。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "偷或不偷的二选一状态是线型 DP 的最经典模板。",
    javaSnippet: `int prev2 = 0, prev1 = 0;
for (int x : nums) {
    int cur = Math.max(prev1, prev2 + x);
    prev2 = prev1; prev1 = cur;
}
return prev1;`,
  },
  {
    number: 279,
    slug: "perfect-squares",
    title: "完全平方数",
    difficulty: "中等",
    topic: "动态规划",
    prompt: "给定整数 n，返回和为 n 的完全平方数（1, 4, 9...）的最少数量。",
    approach: "完全背包 DP：dp[i] = min(dp[i - j*j] + 1)，枚举所有 j*j <= i 更新最优解。",
    timeComplexity: "O(n√n)",
    spaceComplexity: "O(n)",
    pitfalls: "dp[0] = 0，其余初始化为极大值或直接初始化为 i（全用 1 拼出）。",
    javaSnippet: `int[] dp = new int[n + 1];
for (int i = 1; i <= n; i++) {
    dp[i] = i;
    for (int j = 1; j * j <= i; j++) dp[i] = Math.min(dp[i], dp[i - j * j] + 1);
}
return dp[n];`,
  },
  {
    number: 322,
    slug: "coin-change",
    title: "零钱兑换",
    difficulty: "中等",
    topic: "动态规划",
    prompt: "给定不同面额硬币 coins（每种无限个）和总金额 amount，计算凑成总金额所需的最少硬币个数，凑不出返回 -1。",
    approach: "完全背包求最小：dp[0] = 0，其余置 amount + 1，对每个金额 i 枚举硬币 c 转移 dp[i] = min(dp[i], dp[i - c] + 1)。",
    timeComplexity: "O(amount · k)",
    spaceComplexity: "O(amount)",
    pitfalls: "不要用 Integer.MAX_VALUE 初始化，否则 +1 会溢出变负数；用 amount + 1 作为不可达哨兵更安全。",
    javaSnippet: `int[] dp = new int[amount + 1];
Arrays.fill(dp, amount + 1); dp[0] = 0;
for (int i = 1; i <= amount; i++)
    for (int c : coins)
        if (c <= i) dp[i] = Math.min(dp[i], dp[i - c] + 1);
return dp[amount] > amount ? -1 : dp[amount];`,
  },
  {
    number: 139,
    slug: "word-break",
    title: "单词拆分",
    difficulty: "中等",
    topic: "动态规划",
    prompt: "给定字符串 s 和字典 wordDict，判断 s 是否可以被空格拆分为一个或多个字典中出现的单词。",
    approach: "dp[i] 表示 s[0..i) 能否拆分：枚举切分点 j，若 dp[j] 为真且 s[j..i) 在 HashSet 中，则 dp[i] = true。",
    timeComplexity: "O(n²)",
    spaceComplexity: "O(n)",
    pitfalls: "可记录字典最大单词长度 maxLen，让 j 仅从 max(0, i - maxLen) 开始大幅加速。",
    javaSnippet: `Set<String> dict = new HashSet<>(wordDict);
boolean[] dp = new boolean[s.length() + 1]; dp[0] = true;
for (int i = 1; i <= s.length(); i++)
    for (int j = 0; j < i; j++)
        if (dp[j] && dict.contains(s.substring(j, i))) { dp[i] = true; break; }
return dp[s.length()];`,
  },
  {
    number: 300,
    slug: "longest-increasing-subsequence",
    title: "最长递增子序列",
    difficulty: "中等",
    topic: "动态规划",
    prompt: "给定整数数组 nums，找到其中最长严格递增子序列（LIS）的长度。",
    approach: "贪心 + 二分 O(n log n)：维护 tails[len] 表示长度为 len+1 的递增子序列的最小末尾元素，对每个 x 二分替换第一个 >= x 的位置。",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    pitfalls: "tails 数组的长度才是答案，数组本身内容不一定等于某一条合法子序列。",
    javaSnippet: `int[] tails = new int[nums.length]; int len = 0;
for (int x : nums) {
    int l = 0, r = len;
    while (l < r) { int m = (l + r) >>> 1; if (tails[m] < x) l = m + 1; else r = m; }
    tails[l] = x; if (l == len) len++;
}
return len;`,
  },
  {
    number: 152,
    slug: "maximum-product-subarray",
    title: "乘积最大子数组",
    difficulty: "中等",
    topic: "动态规划",
    prompt: "给定整数数组 nums（含正负数与 0），找出数组中乘积最大的非空连续子数组，返回该最大乘积。",
    approach: "负负得正！同时维护以当前位置结尾的最大乘积 curMax 与最小乘积 curMin，遇负数先交换二者再乘 nums[i]。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "遇负数一定要先用临时变量保存旧 curMax 再更新 curMin，避免被覆盖。",
    javaSnippet: `int curMax = nums[0], curMin = nums[0], ans = nums[0];
for (int i = 1; i < nums.length; i++) {
    int x = nums[i];
    if (x < 0) { int t = curMax; curMax = curMin; curMin = t; }
    curMax = Math.max(x, curMax * x);
    curMin = Math.min(x, curMin * x);
    ans = Math.max(ans, curMax);
}
return ans;`,
  },
  {
    number: 416,
    slug: "partition-equal-subset-sum",
    title: "分割等和子集",
    difficulty: "中等",
    topic: "动态规划",
    prompt: "给定只含正整数的非空数组 nums，判断是否能将其分割成两个元素和相等的子集。",
    approach: "转化为 0-1 背包可行性问题：若总和 sum 为奇数直接 false，否则判断能否选出若干数凑出 target = sum / 2，内层倒序遍历。",
    timeComplexity: "O(n · sum)",
    spaceComplexity: "O(sum)",
    pitfalls: "一维 0-1 背包内层 j 必须从 target 倒序遍历到 x，否则同一元素会被重复使用多次。",
    javaSnippet: `int sum = Arrays.stream(nums).sum();
if ((sum & 1) == 1) return false;
int target = sum / 2; boolean[] dp = new boolean[target + 1]; dp[0] = true;
for (int x : nums)
    for (int j = target; j >= x; j--) dp[j] |= dp[j - x];
return dp[target];`,
  },
  {
    number: 32,
    slug: "longest-valid-parentheses",
    title: "最长有效括号",
    difficulty: "困难",
    topic: "动态规划",
    prompt: "给定只包含 '(' 和 ')' 的字符串，找出最长有效（格式正确且连续）括号子串的长度。",
    approach: "下标栈（初始压入哨兵 -1 表示上次失配位置）：遇 '(' 压下标；遇 ')' 弹栈，若栈空则把当前下标压作新哨兵，否则用 i - st.peek() 更新答案。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    pitfalls: "初始压入 -1 哨兵是核心技巧，省掉所有边界分支；也可用左右双向扫描实现 O(1) 空间。",
    javaSnippet: `Deque<Integer> st = new ArrayDeque<>(); st.push(-1); int ans = 0;
for (int i = 0; i < s.length(); i++) {
    if (s.charAt(i) == '(') st.push(i);
    else {
        st.pop();
        if (st.isEmpty()) st.push(i);
        else ans = Math.max(ans, i - st.peek());
    }
}
return ans;`,
  },

  // ==================== 16. 多维动态规划 (5) ====================
  {
    number: 62,
    slug: "unique-paths",
    title: "不同路径",
    difficulty: "中等",
    topic: "多维动态规划",
    prompt: "机器人位于 m × n 网格左上角，每次只能向下或向右移动一步，求到达右下角共有多少条不同路径。",
    approach: "dp[i][j] = dp[i-1][j] + dp[i][j-1]，一维滚动数组压缩为 dp[j] += dp[j-1]。",
    timeComplexity: "O(mn)",
    spaceComplexity: "O(n)",
    pitfalls: "也可直接用组合数 C(m+n-2, m-1) 在 O(min(m,n)) 内算出，但注意用 long 防中间乘法溢出。",
    javaSnippet: `int[] dp = new int[n]; Arrays.fill(dp, 1);
for (int i = 1; i < m; i++)
    for (int j = 1; j < n; j++) dp[j] += dp[j - 1];
return dp[n - 1];`,
  },
  {
    number: 64,
    slug: "minimum-path-sum",
    title: "最小路径和",
    difficulty: "中等",
    topic: "多维动态规划",
    prompt: "给定非负整数 m × n 网格，找出一条从左上角到右下角的路径（仅可向右或向下），使路径上数字总和最小。",
    approach: "dp[i][j] = grid[i][j] + min(dp[i-1][j], dp[i][j-1])，滚动一维数组 O(n) 空间。",
    timeComplexity: "O(mn)",
    spaceComplexity: "O(n)",
    pitfalls: "首行和首列只能单方向转移，需要单独初始化。",
    javaSnippet: `int m = g.length, n = g[0].length; int[] dp = new int[n];
dp[0] = g[0][0];
for (int j = 1; j < n; j++) dp[j] = dp[j - 1] + g[0][j];
for (int i = 1; i < m; i++) {
    dp[0] += g[i][0];
    for (int j = 1; j < n; j++) dp[j] = Math.min(dp[j], dp[j - 1]) + g[i][j];
}
return dp[n - 1];`,
  },
  {
    number: 5,
    slug: "longest-palindromic-substring",
    title: "最长回文子串",
    difficulty: "中等",
    topic: "多维动态规划",
    prompt: "给你一个字符串 s，找到 s 中最长的回文子串。",
    approach: "中心扩展法：枚举每个中心 i（奇数长度 (i, i) 与偶数长度 (i, i+1)），向两侧扩张更新最优起止下标，空间 O(1)。",
    timeComplexity: "O(n²)",
    spaceComplexity: "O(1)",
    pitfalls: "相比 O(n²) 空间的二维 DP，中心扩展常数更小且 O(1) 空间，面试更推荐。",
    javaSnippet: `int start = 0, maxLen = 1;
for (int i = 0; i < s.length(); i++) {
    int len = Math.max(expand(s, i, i), expand(s, i, i + 1));
    if (len > maxLen) { maxLen = len; start = i - (len - 1) / 2; }
}
return s.substring(start, start + maxLen);`,
  },
  {
    number: 1143,
    slug: "longest-common-subsequence",
    title: "最长公共子序列",
    difficulty: "中等",
    topic: "多维动态规划",
    prompt: "给定两个字符串 text1 和 text2，返回它们最长公共子序列（LCS）的长度。",
    approach: "二维 DP：若 s1[i-1] == s2[j-1] 则 dp[i][j] = dp[i-1][j-1] + 1，否则取 max(dp[i-1][j], dp[i][j-1])。",
    timeComplexity: "O(mn)",
    spaceComplexity: "O(mn)",
    pitfalls: "数组多开 1 行 1 列（下标从 1 开始）能省掉大量 i == 0 / j == 0 的特判。",
    javaSnippet: `int m = s1.length(), n = s2.length(); int[][] dp = new int[m + 1][n + 1];
for (int i = 1; i <= m; i++)
    for (int j = 1; j <= n; j++)
        dp[i][j] = s1.charAt(i - 1) == s2.charAt(j - 1)
            ? dp[i - 1][j - 1] + 1
            : Math.max(dp[i - 1][j], dp[i][j - 1]);
return dp[m][n];`,
  },
  {
    number: 72,
    slug: "edit-distance",
    title: "编辑距离",
    difficulty: "中等",
    topic: "多维动态规划",
    prompt: "给定两个单词 word1 和 word2，计算将 word1 转换成 word2 所需的最少单字符操作数（插入/删除/替换）。",
    approach: "dp[i][j] 表示前 i 字符变前 j 字符最少操作：相等继承 dp[i-1][j-1]，不等取 1 + min(删 dp[i-1][j], 插 dp[i][j-1], 换 dp[i-1][j-1])。",
    timeComplexity: "O(mn)",
    spaceComplexity: "O(mn)",
    pitfalls: "务必初始化首行 dp[0][j] = j 与首列 dp[i][0] = i。",
    javaSnippet: `int m = w1.length(), n = w2.length(); int[][] dp = new int[m + 1][n + 1];
for (int i = 0; i <= m; i++) dp[i][0] = i;
for (int j = 0; j <= n; j++) dp[0][j] = j;
for (int i = 1; i <= m; i++)
    for (int j = 1; j <= n; j++)
        dp[i][j] = w1.charAt(i - 1) == w2.charAt(j - 1)
            ? dp[i - 1][j - 1]
            : 1 + Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1]));
return dp[m][n];`,
  },

  // ==================== 17. 技巧 (5) ====================
  {
    number: 136,
    slug: "single-number",
    title: "只出现一次的数字",
    difficulty: "简单",
    topic: "技巧",
    prompt: "非空整数数组中除某元素只出现一次外，其余每个元素均出现两次，找出那个只出现一次的元素（O(n) 时间 O(1) 空间）。",
    approach: "异或运算性质：a ^ a = 0 且 a ^ 0 = a，全数组异或后成对元素抵消，结果即为唯一元素。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "若进阶为「其余元素出现三次」，需按 32 位逐位统计 1 的个数对 3 取模。",
    javaSnippet: `int ans = 0;
for (int x : nums) ans ^= x;
return ans;`,
  },
  {
    number: 169,
    slug: "majority-element",
    title: "多数元素",
    difficulty: "简单",
    topic: "技巧",
    prompt: "给定大小为 n 的数组 nums，返回出现次数严格大于 ⌊n/2⌋ 的多数元素（要求 O(1) 空间）。",
    approach: "Boyer-Moore 摩尔投票法：维护候选人 cand 与票数 count，count == 0 换人，同票 +1、异票 -1，最后留下的必是众数。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "前提是题目保证多数元素一定存在；否则需再遍历一次验证票数 > n/2。",
    javaSnippet: `int cand = 0, cnt = 0;
for (int x : nums) {
    if (cnt == 0) cand = x;
    cnt += (x == cand) ? 1 : -1;
}
return cand;`,
  },
  {
    number: 75,
    slug: "sort-colors",
    title: "颜色分类",
    difficulty: "中等",
    topic: "技巧",
    prompt: "给定仅包含 0、1、2 三种元素的数组，原地按 0→1→2 顺序排序（要求一趟扫描、常数空间）。",
    approach: "荷兰国旗三指针 p0/i/p2：nums[i] == 0 与 p0 交换且双进；nums[i] == 2 与 p2 交换但 i 不动（换回来的数未检查）；1 则 i++。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "与 p2 交换后千万不能递增 i，因为从右侧换过来的元素可能是 0 或 2，需再次判定。",
    javaSnippet: `int p0 = 0, i = 0, p2 = nums.length - 1;
while (i <= p2) {
    if (nums[i] == 0) swap(nums, p0++, i++);
    else if (nums[i] == 2) swap(nums, i, p2--);
    else i++;
}`,
  },
  {
    number: 31,
    slug: "next-permutation",
    title: "下一个排列",
    difficulty: "中等",
    topic: "技巧",
    prompt: "原地将整数数组调整为其字典序更大的下一个排列；若已是最大排列，则重排为最小升序排列。",
    approach: "三步法：①从右往左找第一个降序位置 i（nums[i] < nums[i+1]）；②从右往左找第一个 > nums[i] 的 j 并交换；③将 [i+1, n-1] 翻转升序。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "若整个数组降序（i == -1），直接跳过第二步，翻转全数组即可。",
    javaSnippet: `int n = nums.length, i = n - 2;
while (i >= 0 && nums[i] >= nums[i + 1]) i--;
if (i >= 0) {
    int j = n - 1;
    while (nums[j] <= nums[i]) j--;
    swap(nums, i, j);
}
reverse(nums, i + 1, n - 1);`,
  },
  {
    number: 287,
    slug: "find-the-duplicate-number",
    title: "寻找重复数",
    difficulty: "中等",
    topic: "技巧",
    prompt: "包含 n+1 个整数的数组，数字都在 [1, n] 范围内且仅有一个重复整数，要求不修改数组且 O(1) 空间找出它。",
    approach: "抽象成环形链表 II（下标 i 指向 nums[i]）：用 Floyd 快慢指针找环，再从 0 同步出发找到入环点即为重复数字。",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    pitfalls: "数组下标 0 永远不会被指向（值域 1..n），因此 0 必然是环外起点。",
    javaSnippet: `int slow = nums[0], fast = nums[nums[0]];
while (slow != fast) { slow = nums[slow]; fast = nums[nums[fast]]; }
int p = 0;
while (p != slow) { p = nums[p]; slow = nums[slow]; }
return p;`,
  },
];

// Verify we have all 100 official LeetCode Hot 100 problems!
// Wait: let's check exact count of items above:
// 3+4+2+3+5+4+14+15+4+8+6+5+3+4+10+5+5 = 100!!

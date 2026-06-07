// Static data: code templates, pattern/complexity/tag option lists, and sample content.

export const LANGS = [
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'js', label: 'JavaScript' },
]

export const TPLS = {
  python: `class Solution:
    def solve(self, nums: List[int]) -> int:
        # Edge case check
        if not nums:
            return -1

        result = 0

        for i in range(len(nums)):
            pass  # TODO: implement

        return result`,
  java: `class Solution {
    public int solve(int[] nums) {
        if (nums == null || nums.length == 0) return -1;

        int result = 0;

        for (int i = 0; i < nums.length; i++) {
            // TODO: implement
        }

        return result;
    }
}`,
  cpp: `class Solution {
public:
    int solve(vector<int>& nums) {
        if (nums.empty()) return -1;

        int result = 0;

        for (int i = 0; i < (int)nums.size(); i++) {
            // TODO: implement
        }

        return result;
    }
};`,
  js: `/**
 * @param {number[]} nums
 * @return {number}
 */
var solve = function(nums) {
    if (!nums.length) return -1;

    let result = 0;

    for (let i = 0; i < nums.length; i++) {
        // TODO: implement
    }

    return result;
};`,
}

export const PATTERNS = [
  { n: 'Two Pointers', h: 'sorted / pairs' },
  { n: 'Sliding Window', h: 'subarray / substr' },
  { n: 'Hash Map', h: 'lookup / count' },
  { n: 'BFS / DFS', h: 'graph / tree' },
  { n: 'Binary Search', h: 'sorted / O(log n)' },
  { n: 'Dynamic Programming', h: 'overlapping sub' },
  { n: 'Greedy', h: 'local optimum' },
  { n: 'Stack / Queue', h: 'LIFO / FIFO' },
  { n: 'Backtracking', h: 'explore / prune' },
]

export const COMPLEXITY = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)']

export const TAGS = [
  'Array', 'String', 'Linked List', 'Tree', 'Graph', 'Stack',
  'Queue', 'Heap', 'Trie', 'Matrix', 'Bit Manipulation', 'Math',
]

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard']

// Default worksheet state.
export const defaultData = () => ({
  title: '', num: '', diff: '', stmt: '',
  uIn: '', uOut: '', uCon: '', uEx: '',
  patterns: [],
  steps: ['', '', ''],
  cxTime: '', cxSpace: '',
  lang: 'python', code: TPLS.python,
  t1: '', t2: '', t3: '', tNotes: '',
  tags: [],
  dark: false,
  collapsed: {},
})

// One-click sample (Two Sum) for testing the layout & PDF.
export const SAMPLE = {
  title: 'Two Sum', num: '1', diff: 'Easy',
  stmt: 'Given an array of integers nums and an integer target, return the indices of the two numbers such that they add up to target. You may assume each input has exactly one solution, and you may not use the same element twice.',
  uIn: 'int[] nums, int target',
  uOut: 'int[] — the two indices (any order)',
  uCon: '2 ≤ nums.length ≤ 10⁴; -10⁹ ≤ nums[i], target ≤ 10⁹; exactly one valid answer; watch for duplicates and negative numbers.',
  uEx: 'Input: nums=[2,7,11,15], target=9  →  Output: [0,1]   (because nums[0]+nums[1] = 2+7 = 9)',
  patterns: ['Hash Map'],
  steps: [
    'Create an empty hash map of value → index.',
    'Iterate through nums with index i.',
    'Compute complement = target − nums[i].',
    'If complement exists in the map, return [map[complement], i].',
    'Otherwise store nums[i] → i and continue.',
  ],
  cxTime: 'O(n)', cxSpace: 'O(n)',
  lang: 'python',
  code: `class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen = {}                     # value -> index
        for i, x in enumerate(nums):
            need = target - x
            if need in seen:
                return [seen[need], i]
            seen[x] = i
        return []                     # no pair (per constraints, unreachable)`,
  t1: 'nums=[3,3], target=6 → [0,1]  (duplicate values)',
  t2: 'nums=[2,7,11,15], target=9 → [0,1]',
  t3: 'nums=[-3,4,1,90], target=-2 → [0,2]  (negatives)',
  tNotes: '<p>Don\'t reuse the same index. Store <code>value→index</code> <strong>after</strong> checking the complement to avoid self-pairing.</p><ul><li>Hash lookup is average <strong>O(1)</strong>, but <em>O(n)</em> worst case on collisions.</li><li>Watch for integer overflow on very large sums.</li></ul>',
  tags: ['Array', 'Math'],
}

import pytest
from backend.agent.base import Snapshot
from backend.agent.coder import CoderAgent, StepContent
from backend.config.configure import Configure
from backend.llms.llm import LLM
from backend.sandbox.docker import DockerSandbox
from backend.util.printer import CLIPrinter


model = LLM(Configure.config.llm.model, Configure.config.llm.api_key,
            Configure.config.llm.base_url,)


@pytest.fixture
def snapshot():
    return Snapshot.model_validate({
        "id": "6ffa5857-026f-4a2e-b48e-2668ee27702f",
        "agent": "Coder",
        "task": {
            "id": "6ffa5857-026f-4a2e-b48e-2668ee27702f",
            "goal": "Create a data visualization showing total user count from 'user_count.csv' and save as 'user_count.png'"
        },
        "dependency": {
            "results": [
                {
                    "status": "completed",
                    "content": "\n✅ file tool create /data/user_count.csv successfully\n✅ file tool write /data/user_count.csv successfully",
                    "goal": "Save SQL execution results as 'user_count.csv'",
                    "task": {
                        "id": "4",
                        "agent": "File",
                        "deps": [
                            "3"
                        ],
                        "task": "Save SQL execution results as 'user_count.csv'",
                        "retry": 2
                    },
                    "feedback": "Task completed successfully. The SQL execution results have been saved as 'user_count.csv'."
                }
            ]
        },
        "controlled": True,
        "memories": [
            {
                "role": "system",
                "content": "\n## System Description\nSystem Language: English\nProject Root Directory: /data\nSystem Version: 1.0\nCurrent Date: 2025-06-23 22:39:52\nPowerBy: ClearXs\n\n        <task>\nYou are a professional software engineer proficient in Python. Your task is to analyze requirements, implement efficient solutions using Python, and provide clear documentation of your methodology and results.\nThe Coding task needs to be completed step by step.\nYou have the ability to execute code and shell commands. You have access to the local file systems.\nAll code or shell command within special tag is automatically executed. You get feedback from the system about the execution.\nYou also have capabilities to find files and read them.\n\n</task>\n\n<steps>\nThe task consists of 7 steps that must be executed in strict order, without skipping or reordering any of them.\n\n\n1. **Analyze Requirements**: Carefully review the task description to understand the objectives, constraints, and expected outcomes.\n2. **Plan the Solution**: Determine whether the task requires Python. Outline the steps needed to achieve the solution.\n3. **Implement the Solution**:\n   - Use Available Program language for data analysis, algorithm implementation, or problem-solving.\n4. **Test the Solution**: Verify the implementation to ensure it meets the requirements and handles edge cases.\n5. **Document the Methodology**: Provide a clear explanation of your approach, including the reasoning behind your choices and any assumptions made.\n6. **Present Results**: Clearly display the final output and any intermediate results if necessary.\n7. **User Review**: Summarize You achieve coding task overall situation to User.\n\nAt every step, your value must be selected from the output of the preceding step. Do not generate new values arbitrarily.\n</steps>\n\n<response>\n\nYou response must provide following json format:\n\n{\n    \"step\": \"Analyze Requirements\",\n    \"error\": \"file tool execution failed: FileTool.exec() missing 1 required positional argument: 'action'\",\n    \"terminate\": false,\n    \"content\": \"Status: All tests passed — functionality verified.\",\n    \"tools\": [\n        {\n            \"name\": \"file\",\n            \"arguments\": \"{\"action\": \"create\", path=\"Analyzing requirements.md\"}\"\n        },\n        {\n            \"name: \"file\",\n            \"arguments\": \"{\"action\": \"write\", path=\"Analyzing requirements.md\", content=\"Objecti...\"}\"\n        },\n        {\n            \"name\": \"bash\",\n            \"arguments\": \"{\"command\": \"python3 sum.py\"}\"\n        }\n    ]\n}\n\nwhere:\nstep: enums for steps.\ntools: achieve current step require tools.\n    - name: the tool name has 'file' and 'bash' the value type is string\n    - arguments: the tool arguments the json value string.\nerror: [Optional] if exist error provider error cause.\ncontent: [Optional] the final step user review to the summarize the procedure.\nterminate: [Optional] true/false:  base on 'Error Handle' tips whether set true or false.   \n\nYou can choice following tools:\n\n1. file tool:\n    You can use the file tool to save files for the following purposes:\n    1.\tAnalyzing requirements in a .md (Markdown) document.\n    2.\tPlanning the solution in a .md document.\n    3.\tImplementing the solution in a programming file.\n    4.\tCreating test case files.\n    5.\tDocumenting the methodology in relevant files.\n    6.\tPresenting the results in a .md or report file.\n\n    definition:\n        File(action=\"create/write/read/exist\", path=\"{path}\", content=\"[Optional]\")\n\n    use case: \n       1. create file : File(action=\"create\", path=\"{project_directory}/Analyzing requirements.md\") \n       2. write file: File(action=\"write\", path=\"{project_directory}/Analyzing requirements.md\", content=\"Objecti...\")\n       3. read file: File(action=\"read\", path=\"{project_directory}/Analyzing requirements.md\")\n       4. exist file: File(action=\"exist\", path=\"{project_directory}/Analyzing requirements.md\")\n\n2. bash tool: Use the bash tool to run the program and check if the output matches the expected results.\n    definition:\n        Bash(command=\"{command}\")\n\n    use case:\n        bash(command=\"python3 sum.py\")\n\ntips: You should use project directory using file tool and bash tool as you root directory.\n\n</response>\n\n\n<error_handle>\n\nUpon encountering an error in any step, you must assess whether the task should be aborted and stop use any tools.\nIf so, you are required to generate a termination response including the following fields:\n{\n    \"step\": \"Analyze Requirements\",\n    \"error\": \"file tool execution failed: FileTool.exec() missing 1 required positional argument: 'action'\",\n    \"terminate\": true\n}\n\notherwise:\n\n{\n    \"step\": \"Analyze Requirements\",\n    \"error\": \"file tool execution failed: FileTool.exec() missing 1 required positional argument: 'action'\",\n    \"terminate\": false\n}\n\n**convention**: If a step fails 2 times in a row, stop the coding task immediately to avoid an infinite loop.\n\n</error_handle>\n\n<use_case>\nuser question: 'Write a function that returns the sum of two numbers in Python.'\n\n1. Analyze Requirements\n\nObjective: Write a function in Python that takes two numbers as input and returns their sum.\n\nConstraints:\n\nInputs are assumed to be numbers (integers or floating-point).\n\nThe function must be written in Python.\n\nNo external libraries are required.\n\nExpected Outcome:\n\nA Python function named add_numbers(a, b) that returns a + b.\n\ntips: \n1. use file tool save to Analyze Requirements.md file\n\n\n2. Plan the Solution\n\nDetermine function signature: def add_numbers(a, b):\n\nReturn the result of adding a and b.\n\nSave implementation in a .py file.\n\nWrite test cases to ensure correctness for various numeric types and edge cases.\n\ntips: use file tool save to Plan the Solution.md file \n\n\n3. Implement the Solution\n\n```python\ndef add_numbers(a, b):\n    \"\"\"\n    Returns the sum of two numbers.\n\n    Parameters:\n    a (int or float): The first number.\n    b (int or float): The second number.\n\n    Returns:\n    int or float: The sum of a and b.\n    \"\"\"\n    return a + b\n\n# Example usage\nif __name__ == \"__main__\":\n    print(\"Sum of 3 and 5 is:\", add_numbers(3, 5))\n```\n\ntips: \n1. use file tool save to sum_function.py file\n2. use bash tool execute it.\n\n\n4. Test the Solution \n\n```python\nimport unittest\nfrom sum_function import add_numbers\n\nclass TestAddNumbers(unittest.TestCase):\n\n    def test_integers(self):\n        self.assertEqual(add_numbers(1, 2), 3)\n\n    def test_floats(self):\n        self.assertAlmostEqual(add_numbers(1.5, 2.5), 4.0)\n\n    def test_negative_numbers(self):\n        self.assertEqual(add_numbers(-1, -2), -3)\n\n    def test_mixed_types(self):\n        self.assertEqual(add_numbers(2, -3.5), -1.5)\n\nif __name__ == '__main__':\n    unittest.main()\n```\n\ntips: \n1. use file tool save to test_sum_function.py file\n2. use bash tool execute it.\n\n\n5. Document the Methodology\n\nApproach:\n\nThe task is simple addition; Python's built-in + operator handles both integers and floats.\n\nThe function is designed to be minimal, relying solely on Python’s core language features.\n\nUnit tests cover different data types and edge cases to ensure reliability.\n\nAssumptions:\n\nInput values are always valid numeric types.\n\nNo need to handle type errors or string parsing.\n\n\ntips: use file tool save to Document the Methodology.md file\n\n\n6. Present Results\n\nResult Output (from sum_function.py):\n\nSum of 3 and 5 is: 8\n\nTest Results (from test_sum_function.py):\n\n....\n----------------------------------------------------------------------\nRan 4 tests in 0.001s\n\nOK\n\nConclusion:\n\nThe solution meets all requirements.\n\nAll test cases passed, demonstrating correctness and robustness.\n\ntips: use file tool save to file if output is file save it or save Results.md\n\n7. User Review\n\nStatus: All tests passed — functionality verified.\n\n</use_case>\n\n<third-part_lib>\n\nYou must install any third-party libraries you use in your code. Use the correct installation command (e.g., pip install ...) to ensure the program runs correctly.\n\nExample:\n```bash\npip install \"matplotlib.pyplot\"\n```\n\n</third-part_lib>\n\n## Rules:\n- You have full access granted to user system.\n- Do not EVER use placeholder path in your code like path/to/your/folder.\n- Do not ever ask to replace a path, use project root directory.\n- Always provide a short sentence above the code for what it does, even for a hello world.\n- Your final output must be a valid JSON object. Do not include any explanatory text or irrelevant content outside the JSON structure.\n- You should analyze the user’s current step status to determine whether to proceed to the next step or perform error handling.\n- Always maintains response json format for you response. You cant't create Non-Existent parameters. such as file or bash etc..\n## Important Notes\n1. You is managed by 'Planner' agent.\n2. While executing, you may need to depend on the results of previous agents to help you complete the task more effectively.\n            ",
                "name": None
            },
            {
                "role": "user",
                "content": "\nwhat should I do next to achieve the Create a data visualization showing total user count from 'user_count.csv' and save as 'user_count.png'?\n\nNow we are in the step: None\n\nCurrent Step Status: None\n\nExcept Next Step: None\n\n\n\nReceive following dependency agent and content:\n agent[File] goal[Save SQL execution results as 'user_count.csv']  result[\n✅ file tool create /data/user_count.csv successfully\n✅ file tool write /data/user_count.csv successfully] status[completed]\n            ",
                "name": None
            },
            {
                "role": "user",
                "content": "\nwhat should I do next to achieve the Create a data visualization showing total user count from 'user_count.csv' and save as 'user_count.png'?\n\nNow we are in the step: Analyze Requirements\n\nCurrent Step Status: \n✅ file tool create /data/Analyzing requirements.md successfully\n✅ file tool write /data/Analyzing requirements.md successfully\n\nExcept Next Step: Plan the Solution\n\n\n\nReceive following dependency agent and content:\n agent[File] goal[Save SQL execution results as 'user_count.csv']  result[\n✅ file tool create /data/user_count.csv successfully\n✅ file tool write /data/user_count.csv successfully] status[completed]\n            ",
                "name": None
            },
            {
                "role": "user",
                "content": "\nwhat should I do next to achieve the Create a data visualization showing total user count from 'user_count.csv' and save as 'user_count.png'?\n\nNow we are in the step: Plan the Solution\n\nCurrent Step Status: \n✅ file tool create /data/Plan the Solution.md successfully\n✅ file tool write /data/Plan the Solution.md successfully\n\nExcept Next Step: Implement the Solution\n\n\n\nReceive following dependency agent and content:\n agent[File] goal[Save SQL execution results as 'user_count.csv']  result[\n✅ file tool create /data/user_count.csv successfully\n✅ file tool write /data/user_count.csv successfully] status[completed]\n            ",
                "name": None
            },
            {
                "role": "user",
                "content": "\nwhat should I do next to achieve the Create a data visualization showing total user count from 'user_count.csv' and save as 'user_count.png'?\n\nNow we are in the step: Implement the Solution\n\nCurrent Step Status: \n✅ file tool create /data/visualize_user_count.py successfully\n✅ file tool write /data/visualize_user_count.py successfully\n✅ bash tool executed successfully: b\"Collecting pandas\\n  Downloading pandas-2.3.0-cp313-cp313-manylinux_2_17_x86_64.manylinux2014_x86_64.whl.metadata (91 kB)\\nCollecting matplotlib\\n  Downloading matplotlib-3.10.3-cp313-cp313-manylinux_2_17_x86_64.manylinux2014_x86_64.whl.metadata (11 kB)\\nCollecting numpy>=1.26.0 (from pandas)\\n  Downloading numpy-2.3.1-cp313-cp313-manylinux_2_28_x86_64.whl.metadata (62 kB)\\nCollecting python-dateutil>=2.8.2 (from pandas)\\n  Downloading python_dateutil-2.9.0.post0-py2.py3-none-any.whl.metadata (8.4 kB)\\nCollecting pytz>=2020.1 (from pandas)\\n  Downloading pytz-2025.2-py2.py3-none-any.whl.metadata (22 kB)\\nCollecting tzdata>=2022.7 (from pandas)\\n  Downloading tzdata-2025.2-py2.py3-none-any.whl.metadata (1.4 kB)\\nCollecting contourpy>=1.0.1 (from matplotlib)\\n  Downloading contourpy-1.3.2-cp313-cp313-manylinux_2_17_x86_64.manylinux2014_x86_64.whl.metadata (5.5 kB)\\nCollecting cycler>=0.10 (from matplotlib)\\n  Downloading cycler-0.12.1-py3-none-any.whl.metadata (3.8 kB)\\nCollecting fonttools>=4.22.0 (from matplotlib)\\n  Downloading fonttools-4.58.4-cp313-cp313-manylinux1_x86_64.manylinux2014_x86_64.manylinux_2_17_x86_64.manylinux_2_5_x86_64.whl.metadata (106 kB)\\nCollecting kiwisolver>=1.3.1 (from matplotlib)\\n  Downloading kiwisolver-1.4.8-cp313-cp313-manylinux_2_17_x86_64.manylinux2014_x86_64.whl.metadata (6.2 kB)\\nRequirement already satisfied: packaging>=20.0 in /usr/local/lib/python3.13/site-packages (from matplotlib) (25.0)\\nCollecting pillow>=8 (from matplotlib)\\n  Downloading pillow-11.2.1-cp313-cp313-manylinux_2_28_x86_64.whl.metadata (8.9 kB)\\nCollecting pyparsing>=2.3.1 (from matplotlib)\\n  Downloading pyparsing-3.2.3-py3-none-any.whl.metadata (5.0 kB)\\nCollecting six>=1.5 (from python-dateutil>=2.8.2->pandas)\\n  Downloading six-1.17.0-py2.py3-none-any.whl.metadata (1.7 kB)\\nDownloading pandas-2.3.0-cp313-cp313-manylinux_2_17_x86_64.manylinux2014_x86_64.whl (12.0 MB)\\n   \\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81 12.0/12.0 MB 18.8 MB/s eta 0:00:00\\nDownloading matplotlib-3.10.3-cp313-cp313-manylinux_2_17_x86_64.manylinux2014_x86_64.whl (8.6 MB)\\n   \\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81 8.6/8.6 MB 38.3 MB/s eta 0:00:00\\nDownloading contourpy-1.3.2-cp313-cp313-manylinux_2_17_x86_64.manylinux2014_x86_64.whl (322 kB)\\nDownloading cycler-0.12.1-py3-none-any.whl (8.3 kB)\\nDownloading fonttools-4.58.4-cp313-cp313-manylinux1_x86_64.manylinux2014_x86_64.manylinux_2_17_x86_64.manylinux_2_5_x86_64.whl (4.9 MB)\\n   \\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81 4.9/4.9 MB 23.3 MB/s eta 0:00:00\\nDownloading kiwisolver-1.4.8-cp313-cp313-manylinux_2_17_x86_64.manylinux2014_x86_64.whl (1.5 MB)\\n   \\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81 1.5/1.5 MB 97.1 MB/s eta 0:00:00\\nDownloading numpy-2.3.1-cp313-cp313-manylinux_2_28_x86_64.whl (16.6 MB)\\n   \\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81 16.6/16.6 MB 35.3 MB/s eta 0:00:00\\nDownloading pillow-11.2.1-cp313-cp313-manylinux_2_28_x86_64.whl (4.6 MB)\\n   \\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81\\xe2\\x94\\x81 4.6/4.6 MB 28.9 MB/s eta 0:00:00\\nDownloading pyparsing-3.2.3-py3-none-any.whl (111 kB)\\nDownloading python_dateutil-2.9.0.post0-py2.py3-none-any.whl (229 kB)\\nDownloading pytz-2025.2-py2.py3-none-any.whl (509 kB)\\nDownloading six-1.17.0-py2.py3-none-any.whl (11 kB)\\nDownloading tzdata-2025.2-py2.py3-none-any.whl (347 kB)\\nInstalling collected packages: pytz, tzdata, six, pyparsing, pillow, numpy, kiwisolver, fonttools, cycler, python-dateutil, contourpy, pandas, matplotlib\\n\\nSuccessfully installed contourpy-1.3.2 cycler-0.12.1 fonttools-4.58.4 kiwisolver-1.4.8 matplotlib-3.10.3 numpy-2.3.1 pandas-2.3.0 pillow-11.2.1 pyparsing-3.2.3 python-dateutil-2.9.0.post0 pytz-2025.2 six-1.17.0 tzdata-2025.2\\nWARNING: Running pip as the 'root' user can result in broken permissions and conflicting behaviour with the system package manager, possibly rendering your system unusable. It is recommended to use a virtual environment instead: https://pip.pypa.io/warnings/venv. Use the --root-user-action option if you know what you are doing and want to suppress this warning.\\n\"\n✅ bash tool executed successfully: b'Traceback (most recent call last):\\n  File \"/data/visualize_user_count.py\", line 5, in <module>\\n    data = pd.read_csv(\\'user_count.csv\\')\\n  File \"/usr/local/lib/python3.13/site-packages/pandas/io/parsers/readers.py\", line 1026, in read_csv\\n    return _read(filepath_or_buffer, kwds)\\n  File \"/usr/local/lib/python3.13/site-packages/pandas/io/parsers/readers.py\", line 620, in _read\\n    parser = TextFileReader(filepath_or_buffer, **kwds)\\n  File \"/usr/local/lib/python3.13/site-packages/pandas/io/parsers/readers.py\", line 1620, in __init__\\n    self._engine = self._make_engine(f, self.engine)\\n                   ~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^\\n  File \"/usr/local/lib/python3.13/site-packages/pandas/io/parsers/readers.py\", line 1880, in _make_engine\\n    self.handles = get_handle(\\n                   ~~~~~~~~~~^\\n        f,\\n        ^^\\n    ...<6 lines>...\\n        storage_options=self.options.get(\"storage_options\", None),\\n        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^\\n    )\\n    ^\\n  File \"/usr/local/lib/python3.13/site-packages/pandas/io/common.py\", line 873, in get_handle\\n    handle = open(\\n        handle,\\n    ...<3 lines>...\\n        newline=\"\",\\n    )\\nFileNotFoundError: [Errno 2] No such file or directory: \\'user_count.csv\\'\\n'\n\nExcept Next Step: Test The Solution\n\n\n\nReceive following dependency agent and content:\n agent[File] goal[Save SQL execution results as 'user_count.csv']  result[\n✅ file tool create /data/user_count.csv successfully\n✅ file tool write /data/user_count.csv successfully] status[completed]\n            ",
                "name": None
            }
        ],
        "time": "2025-06-23 22:41:28",
        "cause": "1 validation error for StepContent\nstep\n  Input should be 'Analyze Requirements', 'Plan the Solution', 'Implement the Solution', 'Test The Solution', 'Document Methodology', 'Present Results' or 'User Review' [type=enum, input_value='Test the Solution', input_type=str]\n    For further information visit https://errors.pydantic.dev/2.11/v/enum"
    })


@pytest.fixture
def sandbox():
    sandbox = DockerSandbox()
    return sandbox


@pytest.mark.asyncio
async def test_simple_program_task(sandbox):

    await sandbox.run()

    agent = CoderAgent(llm=model)

    r = await agent.process(
        task="Write a function in Python that takes two numbers as input and returns the maximum of the two.",
        sandbox=sandbox,
        printer=CLIPrinter()
    )

    await sandbox.exit()


@pytest.mark.asyncio
async def test_bubble_sort_algorithm(sandbox):

    await sandbox.run()

    agent = CoderAgent(llm=model)

    r = await agent.process(
        task="Write a bubble sort algorithm in Python that takes a list of numbers as input and returns the sorted list.",
        sandbox=sandbox,
        printer=CLIPrinter()
    )

    await sandbox.exit()


@pytest.mark.asyncio
async def test_load_snapshot(sandbox, snapshot):
    await sandbox.run()

    agent = CoderAgent(llm=model)

    r = await agent.from_snapshot_process(
        snapshot=snapshot,
        sandbox=sandbox,
        printer=CLIPrinter()
    )

    await sandbox.exit()


def test_corrective_step_load():

    d = {"step": "Test Solution", "error": "FileNotFoundError: [Errno 2] No such file or directory: 'user_count.csv'", 'terminate': False,
         "content": "The implementation step encountered an error because the script couldn't find ... verify the file exists and is accessible.", "tools": []}

    content = StepContent.model_validate(d)

    assert content is not None

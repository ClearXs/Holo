import pickle
import pytest

from backend.alphasql.algorithm.mcts.mcts import MCTSSolver
from backend.alphasql.algorithm.mcts.reward import MajorityVoteRewardModel
from backend.config.configure import Configure

from . import task


@pytest.mark.asyncio
async def test_mcts_solve():
    llm_kwargs = {
        "model": "qwen2.5-coder-7b-instruct",
        # "model": "deepseek-chat",
        "base_url": "http://192.168.110.191:30010/v1",
        # "base_url": Configure.config.llm.base_url,
        "api_key": "chat_bi",
        # "api_key": Configure.config.llm.api_key,
        "n": 3,
        "top_p": 0.8,
        "max_tokens": 4096,
        "temperature": 0.8,
    }
    reward_model = MajorityVoteRewardModel(llm_kwargs=None)
    max_rollout_steps = 1
    exploration_constant = 1.4
    mcts_solver = MCTSSolver(
        task=task,
        connection_params=Configure.config.database,
        max_rollout_steps=max_rollout_steps,
        exploration_constant=exploration_constant,
        llm_kwargs=llm_kwargs,
        reward_model=reward_model
    )

    nodes = mcts_solver.solve()

    save_path = Configure.data_dir / 'alphasql' / "default.pkl"

    if not save_path.exists():
        save_path.parent.mkdir(parents=True, exist_ok=True)

    with open(save_path, "wb") as f:
        pickle.dump(nodes, f)

    assert len(nodes) > 0

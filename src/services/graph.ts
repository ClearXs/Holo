const useGraphApi = () => {
  const process = async (episode_id: string) => {
    const response = await fetch(
      `/backend/graph/process?episode_id=${episode_id}`,
      {
        method: 'GET',
        headers: { 'content-type': 'application/json' },
      }
    );
    return response.json();
  };

  return { process };
};

export default useGraphApi;

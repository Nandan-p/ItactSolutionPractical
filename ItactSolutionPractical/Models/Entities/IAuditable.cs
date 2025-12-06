namespace ItactSolutionPractical.Models.Entities
{
    public abstract class Auditable
    {
        public DateTime CreatedOn { get; set; } = DateTime.Now;
    }
}

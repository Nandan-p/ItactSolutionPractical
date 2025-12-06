using System.ComponentModel.DataAnnotations;

namespace ItactSolutionPractical.Models.Entities
{
    public class Category : Auditable
    {
        [Key]
        public int CategoryId { get; set; }
        public string CategoryName { get; set; }
    }
}

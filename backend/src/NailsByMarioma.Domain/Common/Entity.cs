namespace NailsByMarioma.Domain.Common;

public abstract class Entity
{
    public Guid Id { get; protected set; } = Guid.NewGuid();
}

public abstract class AggregateRoot : Entity
{
    public DateTime CreatedAtUtc { get; protected set; } = DateTime.UtcNow;
}

public sealed class DomainException : Exception
{
    public DomainException(string message) : base(message) { }
}
